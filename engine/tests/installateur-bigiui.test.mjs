// Installateur unique BigiTools + BigiUI (engine/src/bigiui.js), sur un faux dossier de jeu : jamais celui du joueur.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import * as I from "../src/bigiui.js";
import * as E from "../../app/renderer/bigiui-etapes.js";

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), "bigiui-essai-"));
process.on("exit", () => { try { fs.rmSync(BASE, { recursive: true, force: true }); } catch { /* un fichier tenu par un essai */ } });
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const toc = (titre, version, plus = "") => `## Interface: 16001\n## Title: ${titre}\n## Version: ${version}\n${plus}\nCode.lua\n`;
function addon(base, nom, { titre = nom, version = "1.0", plus = "" } = {}) { ecrit(path.join(base, nom, `${nom}.toc`), toc(titre, version, plus)); ecrit(path.join(base, nom, "Code.lua"), `-- ${nom}\n`); }

function paquet(version = "2.0.0", ui = "0.12.0") {
  const d = fs.mkdtempSync(path.join(BASE, "paquet-"));
  addon(d, "BigiTools", { version }); addon(d, "BIGILUA", { titre: "BIGILUA", version: ui });
  for (const f of ["Needs", "Reminder", "ItemTips", "Plan"]) ecrit(path.join(d, "BigiTools", `${f}.lua`), "-- vide\n");
  ecrit(path.join(d, "BIGILUA", "Images", "fond.tga"), "image".repeat(5000));
  return { bigitools: path.join(d, "BigiTools"), bigiui: path.join(d, "BIGILUA") };
}
const WIM = 'WIM3_Data = {\r\n["x"] = 1,\r\n}\r\nWIM3_History = {\r\n[""] = {\r\n["Testeur"] = {\r\n["Ami"] = {\r\n{\r\n["type"] = 1,\r\n["inbound"] = true,\r\n["msg"] = "Salut\\nWIM3_Data = piège é",\r\n["time"] = 1700000000,\r\n["from"] = "Ami",\r\n},\r\n},\r\n},\r\n},\r\n}\r\nWIM3_HistoryArchive = {\r\n[""] = {\r\n["Testeur"] = {\r\n["convos"] = {\r\n["Vieux"] = "return {{type=1,inbound=false,msg=\\"Ancien\\",time=1600000000,from=\\"Testeur\\"}}",\r\n},\r\n},\r\n},\r\n}\r\nWIM3_Filters = {\r\n}\r\n';
function jeu({ addons = true, wim = true, comptes = ["COMPTE1"] } = {}) {
  const racine = fs.mkdtempSync(path.join(BASE, "jeu-")), w = path.join(racine, "_forever_"), a = path.join(w, "Interface", "AddOns");
  ecrit(path.join(w, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n");
  comptes.forEach((c, i) => {
    ecrit(path.join(w, "WTF", "Account", c, "Royaume", i ? "Autre" : "Testeur", "AddOns.txt"), "Details: enabled\nQuestie: disabled\n");
    ecrit(path.join(w, "WTF", "Account", c, "SavedVariables", "Details.lua"), "DetailsDB = {}\n");
    if (wim) ecrit(path.join(w, "WTF", "Account", c, "SavedVariables", "WIM.lua"), WIM);
  });
  if (addons) {
    addon(a, "BigiTools", { version: "1.5.0" });
    for (const f of ["Needs", "Reminder", "ItemTips", "Plan"]) ecrit(path.join(a, "BigiTools", `${f}.lua`), `-- ${f} du joueur\n`);
    addon(a, "BigiTools_Nav_EK"); addon(a, "TradeSkillMaster"); addon(a, "TradeSkillMaster_AppHelper");
    ecrit(path.join(a, "TradeSkillMaster_AppHelper", "AppData.lua"), "prix\n");
    for (const n of ["DBM-Core", "DBM-GUI", "DBM-Party-Vanilla", "WIM", "Questie", "Auctionator"]) addon(a, n);
    addon(a, "Details", { titre: "|cffff0000Details!|r" }); addon(a, "Details_Streamer");
    addon(a, "Auras"); addon(a, "AurasOptions", { plus: "## Dependencies: Auras" });
    addon(a, "Module", { plus: "## RequiredDeps: Socle" }); addon(a, "Socle");
  }
  return w;
}
const ferme = { ouvert: async () => false };
const noms = (w) => fs.readdirSync(path.join(w, "Interface", "AddOns")).sort();
const lire = (w, ...p) => fs.readFileSync(path.join(w, ...p), "utf8");
// photo complète d'un dossier : chemins et contenus, hors journal
function photo(w) {
  const s = {};
  const va = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n), r = path.relative(w, p); if (/BigiUI-installation\.json/.test(r)) continue; if (fs.statSync(p).isDirectory()) { s[r] = "/"; va(p); } else s[r] = fs.readFileSync(p, "latin1"); } };
  va(w); return s;
}
// après un retour : tout est identique au fichier près, sauf l'addon BigiTools, qui reste à la version la plus récente
const recentBT = (p, v) => { const k = path.join("BigiTools", "BigiTools.toc"); assert.match(p[k], /Version: 1\.5\.0/); return { ...p, [k]: p[k].replace("1.5.0", v) }; };
const restes = (w) => [...fs.readdirSync(w), ...fs.readdirSync(path.join(w, "Interface"))].filter((n) => /nouveau-|encours-|remplace-|\.tmp$/.test(n));
const faute = (code, chemin) => Object.assign(new Error(code), { code, path: chemin });

test("liste : regroupement, dépendances", () => {
  const w = jeu(), l = I.liste(w), g = (c) => l.find((x) => x.cle === c);
  assert.ok(l.every((x) => x.present && x.enJeu && !x.ancien), "aucun ancien dossier");
  assert.deepEqual(g("DBM-Core").dossiers, ["DBM-Core", "DBM-GUI", "DBM-Party-Vanilla"]);
  assert.deepEqual(g("Details").dossiers, ["Details", "Details_Streamer"]);
  assert.equal(g("Details").titre, "Details!");
  assert.deepEqual(g("Auras").dossiers, ["Auras", "AurasOptions"]);
  fs.mkdirSync(path.join(w, "Interface/AddOns/.Details.installation")); assert.equal(I.liste(w).length, l.length, "préparations de l'app ignorées");
  assert.ok(!l.some((x) => /^BigiTools|BIGILUA/.test(x.cle)), "les addons de l'app ne sont pas listés");
  assert.deepEqual(I.avecBesoins(l, ["Module"]).map((x) => x.cle).sort(), ["Module", "Socle"]);
});

test("installation : contenu, fichiers de l'app repris, ancien dossier intact, historique WIM", async () => {
  const w = jeu(), p = paquet(), avant = photo(path.join(w, "Interface", "AddOns")), wtf = photo(path.join(w, "WTF"));
  const pl = await I.plan(w, p, ferme);
  assert.equal(pl.wim, 2); assert.equal(pl.ouvert, false); assert.match(pl.noms.ancien, /AddOns\.old-\d{4}-\d\d-\d\d$/);
  const etapes = [];
  const r = await I.installe(w, p, { ...ferme, avance: (a) => etapes.push(a.part) });
  assert.deepEqual(noms(w), ["BIGILUA", "BIGILUA_WIM", "BigiTools", "BigiTools_Nav_EK", "TradeSkillMaster", "TradeSkillMaster_AppHelper"], "tout est mis de côté, sauf les prix TSM");
  assert.equal(lire(w, "Interface/AddOns/TradeSkillMaster_AppHelper/AppData.lua"), "prix\n");
  assert.match(lire(w, "Interface/AddOns/BigiTools/BigiTools.toc"), /2\.0\.0/);
  for (const f of ["Needs", "Reminder", "ItemTips", "Plan"]) assert.equal(lire(w, `Interface/AddOns/BigiTools/${f}.lua`), `-- ${f} du joueur\n`);
  assert.equal(r.range, pl.noms.ancien);
  assert.deepEqual(photo(path.join(w, r.range)), avant, "ancien dossier AddOns inchangé");
  assert.deepEqual(photo(path.join(w, r.copieWtf)), wtf, "copie de WTF exacte");
  assert.deepEqual(Object.entries(photo(path.join(w, "WTF"))).filter(([k, v]) => v !== wtf[k]).map(([k, v]) => [path.basename(k), v]), [["AddOns.txt", "Details: enabled\r\nQuestie: disabled\r\nTradeSkillMaster: disabled\r\n"]], "WTF : seul TSM est désactivé");
  assert.deepEqual(restes(w), []);
  assert.ok(etapes.every((x, i) => x >= 0 && x <= 1 && (!i || x >= etapes[i - 1])), "avancement croissant");
  const h = lire(w, "Interface/AddOns/BIGILUA_WIM/Historique1.lua");
  assert.ok(!/^WIM3_(Data|Filters)/m.test(h)); assert.match(h, /piège é/); assert.match(h, /Vieux/);
  assert.equal(r.installe && r.retour, true);
});

test("LayerSwap : laissé en place à l'installation, retrouvé dans l'ancien dossier à la suivante, jamais activé de force", async () => {
  const w = jeu(), a = path.join(w, "Interface", "AddOns"), l = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt";
  addon(a, "LayerSwap", { version: "1.14.91" }); ecrit(path.join(a, "LayerSwap", "Media", "logo.tga"), "logo"); ecrit(path.join(w, l), "Details: enabled\nLayerSwap: disabled\n");
  const r = await I.installe(w, paquet(), ferme);
  assert.ok(noms(w).includes("LayerSwap")); assert.equal(lire(w, "Interface/AddOns/LayerSwap/Media/logo.tga"), "logo");
  assert.ok(fs.existsSync(path.join(w, r.range, "LayerSwap", "LayerSwap.toc")), "l'ancien dossier reste entier"); assert.match(lire(w, l), /LayerSwap: disabled/);
  fs.rmSync(path.join(a, "LayerSwap"), { recursive: true });
  await I.installe(w, paquet("2.0.1"), ferme); assert.ok(noms(w).includes("LayerSwap"));
});
test("étapes à l'écran : phases réelles du moteur, futur avant, coche seulement une fois finie, passé après", async () => {
  const w = jeu(), p = paquet(), vues = [], la = (re, d = w) => fs.readdirSync(d).find((n) => re.test(n)), iface = path.join(w, "Interface");
  await I.installe(w, p, { ...ferme, avance: ({ phase }) => {
    if (!phase || vues.at(-1) === phase) return;
    vues.push(phase); // au début de chaque phase, le travail de la précédente est bien fini
    if (phase === "paquet") assert.deepEqual(photo(path.join(w, la(/^WTF\.encours-/))), photo(path.join(w, "WTF")));
    const neuf = la(/^AddOns\.nouveau-/, iface);
    if (phase === "echange") { for (const n of ["BigiTools", "BIGILUA", "BigiTools_Nav_EK"]) assert.ok(fs.existsSync(path.join(iface, neuf, n, "Code.lua")), n); assert.ok(noms(w).includes("Details"), "ancien dossier encore en place"); assert.ok(!la(/^AddOns\.old-/, iface)); }
  } });
  assert.deepEqual(vues, E.PHASES);
  const base = { wtf: "J:\\WTF", ancien: "J:\\old", addons: 30, bigitools: "1", bigiui: "2", repris: true, wim: 5 };
  for (const i of [base, { ...base, wim: 1 }, { ...base, wtf: null, ancien: null, addons: 0, repris: false, wim: 0 }]) {
    const l = E.etapes(i);
    assert.deepEqual(l.map((e) => e.cle), E.PHASES.filter((c) => l.some((e) => e.cle === c)), "ordre du moteur");
    for (const e of l) { assert.match(e.avant, /\b(sera|seront)\b/); assert.doesNotMatch(e.apres + e.encours + e.pret + (e.detailApres || ""), /\b(sera|seront)\b/); }
  }
  assert.deepEqual(E.PHASES.map((c) => E.etatDe(c, "paquet")), ["pret", "encours", "avant"]); assert.deepEqual(E.PHASES.map((c) => E.etatDe(c, null)), ["avant", "avant", "avant"]);
});

test("récapitulatif : noms et nombres du plan, dossier annoncé = dossier créé", async () => {
  const w = jeu(), p = paquet(), pl = await I.plan(w, p, ferme), addons = pl.groupes.filter((g) => g.enJeu).map((g) => ({ titre: g.titre, dossiers: g.dossiers.length }));
  assert.equal(pl.tsm, true);
  const [a, b] = E.recap({ bigitools: pl.paquet.bigitools, bigiui: pl.paquet.bigiui, repris: true, wim: pl.wim, wtf: pl.noms.wtf, range: pl.noms.ancien, dossiers: pl.addons, addons, tsm: pl.tsm });
  assert.deepEqual([a.titre, b.titre], ["Installés", "Mis de côté"]);
  assert.deepEqual(a.liste, [`BigiTools ${pl.paquet.bigitools}`, `BigiUI ${pl.paquet.bigiui}`]);
  assert.equal(b.liste.length, pl.groupes.length); assert.equal(b.compte, `${addons.length} addons`);
  const notes = b.notes.join("\n"); for (const x of [pl.noms.ancien, pl.noms.wtf, "Anciens addons", "TSM"]) assert.ok(notes.includes(x), x);
  const r = await I.installe(w, p, ferme);
  assert.equal(r.range, pl.noms.ancien); assert.equal(r.ancien, pl.noms.ancien); assert.equal(r.copieWtf, pl.noms.wtf);
  assert.equal(E.recap({ bigitools: "1", bigiui: "2", addons: [], dossiers: 0, range: null })[1].compte, "aucun");
});

test("premier lancement : aucun addon, ni WTF, ni dossier AddOns ; retour à l'état d'origine", async () => {
  const w = jeu({ addons: false, wim: false, comptes: [] }), p = paquet();
  const r = await I.installe(w, p, ferme);
  assert.equal(r.range, null); assert.equal(r.copieWtf, null);
  assert.deepEqual(noms(w), ["BIGILUA", "BigiTools"]);
  const b = await I.revient(w, ferme);
  assert.deepEqual(noms(w), []); assert.ok(fs.existsSync(path.join(w, b.cote, "BIGILUA")));
});

test("second passage le même jour : l'origine reste l'interface d'avant", async () => {
  const w = jeu(), p = paquet(), avant = photo(path.join(w, "Interface", "AddOns"));
  const un = await I.installe(w, p, ferme), deux = await I.installe(w, p, ferme);
  assert.equal(deux.range, `${un.range}-2`); assert.equal(deux.copieWtf, `${un.copieWtf}-2`);
  assert.ok(noms(w).includes("BigiTools_Nav_EK")); assert.equal(deux.ancien, un.range);
  await I.revient(w, ferme);
  assert.deepEqual(photo(path.join(w, "Interface", "AddOns")), recentBT(avant, "2.0.0"));
  // et de nouveau, toujours le même jour
  const trois = await I.installe(w, p, ferme);
  assert.equal(trois.installe, true); assert.notEqual(trois.range, deux.range);
});

test("ancien addon repris : copie exacte, addons nécessaires compris, ancien dossier intact, réactivé", async () => {
  const w = jeu(), p = paquet(), origine = photo(path.join(w, "Interface/AddOns")), liste = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt";
  const { ancien } = await I.installe(w, p, ferme), g = (c) => I.liste(w).find((x) => x.cle === c), base = noms(w);
  assert.ok(I.liste(w).every((x) => x.ancien && (!x.present || x.desactive))); assert.equal(I.liste(w).length, 9); assert.equal(g("TradeSkillMaster").desactive, true, "gardé pour ses prix, désactivé");
  ecrit(path.join(w, liste), "BIGILUA: enabled\r\nDBM-GUI: disabled\r\nDetails: disabled\r\n");
  await assert.rejects(I.reprend(w, ["DBM-Core"], { ouvert: async () => true }), (e) => e.code === "jeu");
  await assert.rejects(I.reprend(w, ["Inconnu"], ferme), /introuvable/);
  await assert.rejects(I.reprend(w, ["DBM-Core"], { ...ferme, place: async () => 1e6 }), /Place insuffisante/);
  assert.deepEqual(noms(w), base);
  const parts = [], r = await I.reprend(w, ["DBM-Core"], { ...ferme, avance: (a) => parts.push(a.part) });
  assert.deepEqual(r.repris, ["Deadly Boss Mods"]); assert.equal(parts.at(-1), 1);
  assert.deepEqual(noms(w), [...base, "DBM-Core", "DBM-GUI", "DBM-Party-Vanilla"].sort()); assert.equal(g("DBM-Core").present, true);
  for (const n of ["DBM-Core", "DBM-GUI"]) assert.deepEqual(photo(path.join(w, "Interface/AddOns", n)), photo(path.join(w, ancien, n)));
  assert.equal(lire(w, liste), "BIGILUA: enabled\r\nDBM-GUI: enabled\r\nDetails: disabled\r\n", "les autres lignes ne changent pas");
  assert.deepEqual((await I.reprend(w, ["Module"], ferme)).repris, ["Module", "Socle"]); assert.ok(noms(w).includes("Socle"));
  assert.deepEqual(photo(path.join(w, ancien)), origine); assert.deepEqual(restes(w), []);
  // modifié depuis dans le jeu : jamais remplacé, seul ce qui manque revient
  ecrit(path.join(w, "Interface/AddOns/DBM-Core/Code.lua"), "-- plus récent\n"); fs.rmSync(path.join(w, "Interface/AddOns/DBM-GUI"), { recursive: true });
  assert.equal(g("DBM-Core").present, false); await I.reprend(w, ["DBM-Core"], ferme);
  assert.equal(lire(w, "Interface/AddOns/DBM-Core/Code.lua"), "-- plus récent\n"); assert.ok(noms(w).includes("DBM-GUI"));
  // retour puis nouvelle installation : l'ancien dossier d'origine reste celui proposé
  await I.metAJour(w, paquet("3.0.0", "0.13.0"), ferme); assert.ok(noms(w).includes("DBM-Core"), "gardé par une mise à jour");
  await I.revient(w, ferme); assert.deepEqual(photo(path.join(w, "Interface/AddOns")), recentBT(origine, "3.0.0"));
});

test("TSM : les prix restent, l'addon réinstallé par l'application TSM est désactivé, sauf s'il a été repris", async () => {
  const w = jeu({ comptes: ["COMPTE1", "COMPTE2"] }), p = paquet(), a = path.join(w, "Interface/AddOns"), l1 = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt", l2 = "WTF/Account/COMPTE2/Royaume/Autre/AddOns.txt";
  assert.equal(await I.sansTsmEnJeu(w, ferme), 0, "rien sans BigiUI");
  await I.installe(w, p, ferme); assert.match(lire(w, "Interface/AddOns/TradeSkillMaster/TradeSkillMaster.toc"), /^## Interface: 16001\n## DefaultState: disabled\n/, "nouveau personnage : désactivé aussi");
  for (const l of [l1, l2]) assert.match(lire(w, l), /^TradeSkillMaster: disabled\r$/m, "désactivé dès l'installation"); assert.equal(await I.sansTsmEnJeu(w, ferme), 0);
  for (const l of [l1, l2]) ecrit(path.join(w, l), "Details: enabled\r\n"); // réinstallé par l'application TSM
  addon(a, "TradeSkillMaster");
  assert.equal(await I.sansTsmEnJeu(w, { ouvert: async () => true }), 0); assert.doesNotMatch(lire(w, l1), /TradeSkill/);
  assert.equal(await I.sansTsmEnJeu(w, ferme), 2); assert.equal(await I.sansTsmEnJeu(w, ferme), 0, "déjà fait");
  for (const l of [l1, l2]) assert.match(lire(w, l), /^TradeSkillMaster: disabled\r$/m);
  assert.doesNotMatch(lire(w, l1), /AppHelper/); assert.match(lire(w, l1), /^Details: enabled\r$/m);
  fs.rmSync(path.join(a, "TradeSkillMaster"), { recursive: true });
  const tsm = () => I.liste(w).find((g) => g.cle === "TradeSkillMaster");
  await I.sansTsmEnJeu(w, ferme); assert.ok(noms(w).includes("TradeSkillMaster"), "installation de la 1.0.0 : remis, désactivé"); assert.match(lire(a, "TradeSkillMaster/TradeSkillMaster.toc"), /DefaultState: disabled/);
  addon(a, "TradeSkillMaster"); assert.equal(tsm().present && tsm().desactive, true); await I.reprend(w, ["TradeSkillMaster"], ferme); assert.equal(tsm().desactive, false, "réactivé sur demande, déjà présent"); assert.doesNotMatch(lire(a, "TradeSkillMaster/TradeSkillMaster.toc"), /DefaultState/); assert.match(lire(w, l1), /^TradeSkillMaster: enabled\r$/m); assert.equal(await I.sansTsmEnJeu(w, ferme), 0);
  assert.match(lire(w, l1), /^TradeSkillMaster: enabled\r$/m, "repris : laissé actif");
  fs.rmSync(path.join(a, "TradeSkillMaster"), { recursive: true }); await I.sansTsmEnJeu(w, ferme); addon(a, "TradeSkillMaster"); await I.sansTsmEnJeu(w, ferme);
  assert.equal(await I.sansTsmEnJeu(w, ferme), 0, "absent un instant pendant une mise à jour : choix gardé");
  fs.rmSync(path.join(a, "TradeSkillMaster"), { recursive: true }); await I.sansTsmEnJeu(w, ferme); await I.sansTsmEnJeu(w, ferme); addon(a, "TradeSkillMaster");
  assert.equal(await I.sansTsmEnJeu(w, ferme), 2, "retiré depuis, puis réinstallé par l'application TSM");
  // prix reçus entre-temps gardés au retour
  const f = path.join(a, "TradeSkillMaster_AppHelper/AppData.lua"), tard = new Date(Date.now() + 5000); ecrit(f, "prix récents\n"); fs.utimesSync(f, tard, tard);
  await I.revient(w, ferme); assert.equal(fs.readFileSync(f, "utf8"), "prix récents\n");
});

test("TSM : fiches par client, marque UTF-8, module qui en dépend, personnage créé depuis", async () => {
  const w = jeu(), a = path.join(w, "Interface/AddOns"), t = path.join(a, "TradeSkillMaster");
  fs.renameSync(path.join(t, "TradeSkillMaster.toc"), path.join(t, "TradeSkillMaster_Vanilla.toc"));
  ecrit(path.join(t, "TradeSkillMaster_Forever.toc"), "\ufeff## Interface: 16001\r\n## Title: TSM\r\n");
  addon(a, "ModuleTSM", { plus: "## Dependencies: TradeSkillMaster" });
  await I.installe(w, paquet(), ferme);
  assert.equal(fs.readFileSync(path.join(t, "TradeSkillMaster_Forever.toc"), "utf8"), "\ufeff## Interface: 16001\r\n## DefaultState: disabled\r\n## Title: TSM\r\n");
  assert.match(fs.readFileSync(path.join(t, "TradeSkillMaster_Vanilla.toc"), "utf8"), /DefaultState: disabled/);
  let cherche = 0; assert.equal(await I.sansTsmEnJeu(w, { ouvert: async () => { cherche++; return false; } }), 0); assert.equal(cherche, 0, "rien à changer : le jeu n'est pas cherché");
  // le module repris a besoin de TSM : réactivé avec lui, pour de bon
  await I.reprend(w, ["ModuleTSM"], ferme); await I.sansTsmEnJeu(w, ferme);
  assert.match(lire(w, "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt"), /^TradeSkillMaster: enabled\r$/m); assert.doesNotMatch(fs.readFileSync(path.join(t, "TradeSkillMaster_Forever.toc"), "utf8"), /DefaultState/);
  // retour à l'ancienne interface : TSM actif aussi pour un personnage créé entre-temps
  const w2 = jeu(), neuf = "WTF/Account/COMPTE1/Royaume/Nouveau/AddOns.txt"; await I.installe(w2, paquet(), ferme);
  ecrit(path.join(w2, neuf), "Details: enabled\r\nTradeSkillMaster: disabled\r\n"); await I.revient(w2, ferme);
  assert.match(lire(w2, neuf), /^TradeSkillMaster: enabled\r$/m); assert.doesNotMatch(lire(w2, "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt"), /TradeSkillMaster: disabled/);
  // TSM désactivé par le joueur avant l'installation, copie des réglages supprimée : son choix reste, l'autre personnage retrouve TSM
  const w3 = jeu({ comptes: ["COMPTE1", "COMPTE2"] }), choix = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt", autre = "WTF/Account/COMPTE2/Royaume/Autre/AddOns.txt"; ecrit(path.join(w3, choix), "TradeSkillMaster: disabled\r\n");
  await I.installe(w3, paquet(), ferme); fs.rmSync(path.join(w3, I.etat(w3).wtf), { recursive: true }); await I.revient(w3, ferme);
  assert.match(lire(w3, choix), /^TradeSkillMaster: disabled\r$/m); assert.match(lire(w3, autre), /^TradeSkillMaster: enabled\r$/m);
  // même chose quand une seule liste manque dans la copie
  const w5 = jeu({ comptes: ["COMPTE1", "COMPTE2"] }); ecrit(path.join(w5, choix), "TradeSkillMaster: disabled\r\n");
  await I.installe(w5, paquet(), ferme); fs.rmSync(path.join(w5, I.etat(w5).wtf, choix.slice(4))); await I.revient(w5, ferme); assert.match(lire(w5, choix), /^TradeSkillMaster: disabled\r$/m);
  // fiche minimale avec marque UTF-8, sans fin de ligne : aller et retour exacts
  const w4 = jeu(), f4 = path.join(w4, "Interface/AddOns/TradeSkillMaster/TradeSkillMaster.toc"); ecrit(f4, "\ufeff## Interface: 16001");
  await I.installe(w4, paquet(), ferme); assert.match(fs.readFileSync(f4, "utf8"), /DefaultState: disabled/); await I.reprend(w4, ["TradeSkillMaster"], ferme); assert.equal(fs.readFileSync(f4, "utf8"), "\ufeff## Interface: 16001");
});

test("anciens dossiers : retrouvés sans journal, le plus récent d'abord", () => {
  const w = jeu({ addons: false }), i = path.join(w, "Interface");
  for (const [d, v] of [["AddOns.old-2026-12-22", "1"], ["AddOns.old-2026-12-23", "2"], ["AddOns.old-2026-12-23-10", "4"], ["AddOns.old-2026-12-23-9", "3"], ["AddOns.sauvegarde", "9"]]) addon(path.join(i, d), "Truc", { version: v });
  addon(path.join(i, "AddOns.old-2026-12-22"), "Vieux");
  const l = I.liste(w), t = l.find((g) => g.cle === "Truc");
  assert.equal(t.version, "4"); assert.deepEqual(t.manque, ["Interface/AddOns.old-2026-12-23-10/Truc"]); assert.ok(l.some((g) => g.cle === "Vieux"));
});

test("retour : liste des addons actifs remise, réglages seulement sur demande", async () => {
  for (const reglages of [false, true]) {
    const w = jeu(), p = paquet();
    await I.installe(w, p, ferme);
    ecrit(path.join(w, "WTF/Account/COMPTE1/SavedVariables/Details.lua"), "DetailsDB = { apres = 1 }\n");
    ecrit(path.join(w, "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt"), "BIGILUA: enabled\n");
    ecrit(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan récent\n");
    const r = await I.revient(w, { ...ferme, reglages });
    assert.equal(lire(w, "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt"), "Details: enabled\nQuestie: disabled\n");
    assert.equal(/apres/.test(lire(w, "WTF/Account/COMPTE1/SavedVariables/Details.lua")), !reglages);
    assert.equal(lire(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan récent\n");
    assert.equal(r.installe, false); assert.deepEqual(restes(w), []);
    if (reglages) assert.ok(fs.readdirSync(w).some((n) => /^WTF\.bigiui-/.test(n)), "réglages récents gardés à côté");
    await assert.rejects(I.revient(w, ferme), /Aucune ancienne interface/);
  }
});

test("jeu ouvert : refus avant, et refus s'il est lancé pendant la copie", async () => {
  const w = jeu(), p = paquet(), avant = photo(w);
  await assert.rejects(I.installe(w, p, { ouvert: async () => true }), (e) => e.code === "jeu");
  assert.deepEqual(photo(w), avant);
  let n = 0;
  await assert.rejects(I.installe(w, p, { ouvert: async () => ++n > 1 }), (e) => e.code === "jeu" && /Rien n'a été changé/.test(e.message));
  assert.deepEqual(photo(w), avant);
});

test("disque plein : refus avant de commencer, et retour complet en cours de copie", async () => {
  const w = jeu(), p = paquet(), avant = photo(w);
  await assert.rejects(I.installe(w, p, { ...ferme, place: async () => 1e6 }), /Place insuffisante/);
  assert.deepEqual(photo(w), avant);
  let n = 0;
  await assert.rejects(I.installe(w, p, { ...ferme, crochet: (q, s) => { if (q === "copie" && ++n === 6) throw faute("ENOSPC", s); } }), /Disque plein.*Rien n'a été changé/s);
  assert.deepEqual(photo(w), avant); assert.deepEqual(restes(w), []);
});

test("échec à chaque point possible : tout revient, pour l'installation, le retour et la mise à jour", async () => {
  const p = paquet();
  const scenarios = [
    ["installe", (w) => w, (w, o) => I.installe(w, p, o)],
    ["reprend", async (w) => { await I.installe(w, p, ferme); }, (w, o) => I.reprend(w, ["Module", "DBM-Core"], o)],
    ["revient", async (w) => { await I.installe(w, p, ferme); }, (w, o) => I.revient(w, { ...o, reglages: true })],
    ["metAJour", async (w) => { await I.installe(w, p, ferme); }, (w, o) => I.metAJour(w, paquet("3.0.0", "0.13.0"), o)],
  ];
  for (const [nom, avantCoup, agit] of scenarios) {
    let points = 0;
    { const w = jeu(); await avantCoup(w); await agit(w, { ...ferme, crochet: () => { points++; } }); }
    assert.ok(points > 3, nom);
    for (let k = 1; k <= points; k++) {
      const w = jeu(); await avantCoup(w);
      const avant = photo(w), etat = I.etat(w);
      let n = 0;
      await assert.rejects(agit(w, { ...ferme, crochet: () => { if (++n === k) throw faute("EIO"); } }), /Rien n'a été changé/, `${nom}, point ${k}`);
      assert.deepEqual(photo(w), avant, `${nom}, point ${k}`);
      assert.deepEqual(I.etat(w), etat);
    }
  }
});

test("coupure de courant à chaque point : la reprise annule ou termine, sans rien perdre", async () => {
  const p = paquet();
  // la coupure est simulée par une copie du dossier du jeu, prise au point d'arrêt
  const vues = [];
  const w = jeu(), avant = photo(w);
  await I.installe(w, p, { ...ferme, crochet: (q, a) => { if (q === "renomme" || q === "validation") { const d = path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_"); fs.cpSync(w, d, { recursive: true }); vues.push(d); } } });
  const apres = photo(w);
  assert.equal(vues.length, 4);
  for (const [i, d] of vues.entries()) {
    assert.equal(I.etat(d).interrompu, true);
    const r = await I.repare(d, ferme);
    assert.deepEqual(r, { resultat: i === 3 ? "terminee" : "annulee", quoi: "installation" });
    const nu = (s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.replace(/X-BigiTools-Copie: \d+/, "")]));
    assert.deepEqual(nu(photo(d)), nu(i === 3 ? apres : avant), `coupure ${i}`);
    assert.equal(await I.repare(d, ferme), null);
  }
  // le jeu relancé après la coupure a recréé un dossier AddOns : mis de côté, pas effacé
  const d = path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_");
  const w2 = jeu(); let pris = false;
  await I.installe(w2, p, { ...ferme, crochet: (q, de) => { if (q === "renomme" && /nouveau-/.test(de) && !pris) { pris = true; fs.cpSync(w2, d, { recursive: true }); } } });
  assert.ok(!fs.existsSync(path.join(d, "Interface/AddOns")));
  addon(path.join(d, "Interface/AddOns"), "Ajout");
  await I.repare(d, ferme);
  assert.ok(noms(d).includes("Details"));
  const cote = fs.readdirSync(path.join(d, "Interface")).find((n) => /^AddOns\.ecarte-/.test(n));
  assert.ok(fs.existsSync(path.join(d, "Interface", cote, "Ajout")));
});

test("coupure juste après l'échange : liste des addons, prix et fichiers de l'app remis quand même", async () => {
  const p = paquet(), liste = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt";
  const coupe = async (agit, w) => { const d = path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_"); await agit({ ...ferme, crochet: (q) => { if (q === "validation") fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } }); assert.equal((await I.repare(d, ferme)).resultat, "terminee"); return d; };
  const w = jeu(); await I.installe(w, p, ferme); ecrit(path.join(w, liste), "DBM-Core: disabled\r\n"); ecrit(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan récent\n");
  const un = await coupe((o) => I.reprend(w, ["DBM-Core"], o), w); assert.equal(lire(un, liste), "DBM-Core: enabled\r\n");
  const deux = await coupe((o) => I.revient(w, o), w); assert.match(lire(deux, liste), /Details: enabled/); assert.equal(lire(deux, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan récent\n");
});

test("retour coupé après la remise des réglages, puis partie jouée : les réglages récents sont gardés", async () => {
  const w = jeu(), d = path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_"), f = "WTF/Account/COMPTE1/SavedVariables/Details.lua";
  await I.installe(w, paquet(), ferme); ecrit(path.join(w, f), "-- réglages avec BigiUI\n");
  await I.revient(w, { ...ferme, reglages: true, crochet: (q, de) => { if (q === "renomme" && de === "Interface/AddOns") fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  const sans = path.join(path.dirname(d), "sans"); fs.cpSync(d, sans, { recursive: true, preserveTimestamps: true });
  await new Promise((ok) => setTimeout(ok, 20)); ecrit(path.join(d, f), "-- partie jouée après la coupure\n");
  const r = await I.repare(d, ferme); assert.deepEqual([r.resultat, r.quoi], ["annulee", "retour"]); assert.match(r.garde, /^WTF\.ecarte-/);
  assert.equal(lire(d, f), "-- réglages avec BigiUI\n"); assert.equal(I.etat(d).installe, true); assert.deepEqual(restes(d), []);
  const cote = fs.readdirSync(d).filter((n) => /^WTF\.ecarte-/.test(n)); assert.equal(cote.length, 1); assert.equal(lire(d, cote[0], f.slice(4)), "-- partie jouée après la coupure\n");
  await I.repare(sans, ferme); assert.ok(!fs.readdirSync(sans).some((n) => /ecarte/.test(n)), "rien de joué : rien de plus sur le disque");
});

test("retour coupé : horloge reculée, WTF recréé, TSM remis malgré une partie jouée", async () => {
  const f = "WTF/Account/COMPTE1/SavedVariables/Details.lua", base = () => path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_");
  const coupe = async (quand, reglages) => { const w = jeu(), d = base(); await I.installe(w, paquet(), ferme); await I.revient(w, { ...ferme, reglages, crochet: (q, de) => { if (quand(q, de) && !fs.existsSync(d)) fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } }); return d; };
  const joue = (d, g, t, le) => { ecrit(path.join(d, g), t); if (le) fs.utimesSync(path.join(d, g), le, le); };
  const un = await coupe((q, de) => q === "renomme" && de === "Interface/AddOns", true); joue(un, f, "-- partie jouée, horloge remise à l'heure\n", new Date(Date.now() - 30 * 864e5));
  assert.match((await I.repare(un, ferme)).garde, /^WTF\.ecarte-/);
  const deux = await coupe((q, de) => q === "renomme" && /^WTF\.encours/.test(de), true); assert.ok(!fs.existsSync(path.join(deux, "WTF"))); joue(deux, f, "-- WTF recréé par le jeu\n");
  const r = await I.repare(deux, ferme); assert.match(r.garde, /^WTF\.ecarte-/); assert.equal(lire(deux, r.garde, f.slice(4)), "-- WTF recréé par le jeu\n");
  const liste = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt", trois = await coupe((q) => q === "validation", false);
  await new Promise((ok) => setTimeout(ok, 20)); ecrit(path.join(trois, liste), lire(trois, liste) + "Choix: disabled\r\n");
  await I.repare(trois, ferme); assert.match(lire(trois, liste), /TradeSkillMaster: enabled/); assert.match(lire(trois, liste), /Choix: disabled/);
});

test("Mac : seul le client de ce dossier compte comme ouvert", () => {
  const d = "/applications/world of warcraft/_forever_", vrai = (l) => I.ouvertMac(`/sbin/launchd\n${l}\n`, [d]);
  assert.ok(vrai("/Applications/World of Warcraft/_forever_/World of Warcraft Forever.app/Contents/MacOS/World of Warcraft"));
  assert.ok(!vrai("/Applications/World of Warcraft/_retail_/World of Warcraft.app/Contents/MacOS/World of Warcraft"));
  assert.ok(!vrai("/Applications/World of Warcraft/World of Warcraft Launcher.app/Contents/MacOS/World of Warcraft Launcher"));
});

test("coupure pendant les finitions : reprises au lancement suivant", async () => {
  const w = jeu(), liste = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt", journal = path.join(w, "Interface/BigiUI-installation.json");
  await I.installe(w, paquet(), ferme); ecrit(path.join(w, liste), "DBM-Core: disabled\r\n");
  let avant; await I.reprend(w, ["DBM-Core"], { ...ferme, crochet: (q) => { if (q === "validation") avant = JSON.parse(fs.readFileSync(journal, "utf8")); } });
  assert.equal(JSON.parse(fs.readFileSync(journal, "utf8")).finitions, undefined);
  const { encours, ...reste } = avant; fs.writeFileSync(journal, JSON.stringify({ ...reste, ...encours.final, finitions: encours.suite })); ecrit(path.join(w, liste), "DBM-Core: disabled\r\n"); // courant coupé juste après la validation
  assert.equal(I.etat(w).interrompu, true); assert.deepEqual(await I.repare(w, ferme), { resultat: "terminee", quoi: "reprise" });
  assert.equal(lire(w, liste), "DBM-Core: enabled\r\n"); assert.equal(I.etat(w).interrompu, false); assert.equal(await I.repare(w, ferme), null);
});

test("finitions du retour reprises après une partie jouée : les fichiers plus récents restent", async () => {
  const w = jeu(), d = path.join(fs.mkdtempSync(path.join(BASE, "coupure-")), "_forever_"), liste = "WTF/Account/COMPTE1/Royaume/Testeur/AddOns.txt", plan = "Interface/AddOns/BigiTools/Plan.lua";
  await I.installe(w, paquet(), ferme);
  await I.revient(w, { ...ferme, crochet: (q) => { if (q === "validation") fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  await new Promise((ok) => setTimeout(ok, 20)); ecrit(path.join(d, liste), "Details: disabled\r\n"); ecrit(path.join(d, plan), "-- plan neuf\n");
  assert.equal((await I.repare(d, ferme)).resultat, "terminee"); assert.equal(lire(d, liste), "Details: disabled\r\n"); assert.equal(lire(d, plan), "-- plan neuf\n");
});

test("historique WIM : un seul compte à l'installation, un autre s'y connecte ensuite", () => {
  const h = I.historiqueWim(jeu()); assert.equal(h.fichiers.length, 1);
  assert.match(h.fichiers[0].toString("utf8"), /local complets, courts = \{ \["Testeur"\] = true \}/); assert.match(h.fichiers[0].toString("utf8"), /if ici\(\) then pose\(\)/);
});

test("fichier verrouillé pour de vrai (Windows) : refus propre, puis succès une fois libéré", { skip: process.platform !== "win32" }, async () => {
  const w = jeu(), p = paquet(), avant = photo(w);
  const tenu = fs.openSync(path.join(w, "Interface/AddOns/Details/Code.lua"), "r"); // un fichier ouvert empêche de renommer son dossier parent
  await assert.rejects(I.installe(w, p, ferme), /utilisé par un autre programme.*Rien n'a été changé/s);
  fs.closeSync(tenu);
  assert.deepEqual(photo(w), avant); assert.deepEqual(restes(w), []);
  // lecture interdite dans WTF
  const f = path.join(w, "WTF/Account/COMPTE1/SavedVariables/Details.lua");
  const ps = spawn("powershell.exe", ["-NoProfile", "-Command", `$h=[IO.File]::Open('${f}','Open','ReadWrite','None'); 'pris'; [Console]::In.ReadLine() | Out-Null; $h.Close()`], { stdio: ["pipe", "pipe", "ignore"] });
  await new Promise((ok) => ps.stdout.once("data", ok));
  await assert.rejects(I.installe(w, p, ferme), /utilisé par un autre programme/);
  const fin = new Promise((ok) => ps.once("exit", ok)); ps.stdin.end("\n"); await fin;
  assert.deepEqual(photo(w), avant);
  assert.equal((await I.installe(w, p, ferme)).ok, true);
});

test("paquet incomplet ou absent : refus sans changement", async () => {
  const w = jeu(), p = paquet(), avant = photo(w);
  fs.rmSync(path.join(p.bigiui, "Code.lua"));
  await assert.rejects(I.installe(w, p, ferme), /Paquet BIGILUA incomplet/);
  await assert.rejects(I.installe(w, { ...p, bigiui: path.join(BASE, "absent") }, ferme), /absent de l'application/);
  assert.deepEqual(photo(w), avant);
});

test("mise à jour : les deux addons ensemble, fichiers de l'app gardés, jamais de retour en arrière", async () => {
  const w = jeu();
  assert.deepEqual(I.aMettreAJour(w, paquet("9.0.0", "9.0.0")), [], "rien tant que BigiUI n'est pas installé par l'app");
  await I.installe(w, paquet(), ferme);
  assert.deepEqual(I.aMettreAJour(w, paquet("1.9.0", "0.11.9")), []);
  const p = paquet("2.1.0", "0.12.10");
  await assert.rejects(I.metAJour(w, p, { ouvert: async () => true }), (e) => e.code === "jeu");
  const r = await I.metAJour(w, p, ferme);
  assert.deepEqual(r.maj.map((x) => `${x.nom} ${x.version}`), ["BigiTools 2.1.0", "BIGILUA 0.12.10"]);
  assert.equal(lire(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- Plan du joueur\n");
  assert.ok(noms(w).includes("TradeSkillMaster_AppHelper")); assert.deepEqual(restes(w), []);
  assert.equal(I.etat(w).retour, true, "le retour reste possible après une mise à jour");
});

for (const n of ["BIGILUA_Relief_EK", "BIGILUA_Encyclopedie"]) test(`${n} : installé avec BigiUI, ajouté à une installation qui ne l'a pas, jamais annoncé à part`, async () => {
  const w = jeu(), sans = paquet(), p = paquet("2.0.0", "0.12.0");
  await I.installe(w, sans, ferme); assert.ok(!noms(w).includes(n));
  addon(path.dirname(p.bigiui), n, { version: "1.0.0" });
  assert.deepEqual(I.aMettreAJour(w, p).map((x) => x.nom), [n], "même version de BigiUI : le relief manquant suffit");
  assert.deepEqual((await I.metAJour(w, p, ferme)).maj, [{ nom: "BIGILUA", version: "0.12.0" }]);
  assert.ok(noms(w).includes(n)); assert.deepEqual(I.aMettreAJour(w, p), []); assert.deepEqual(restes(w), []);
  assert.ok(!I.liste(w).some((g) => /BIGILUA/.test(g.cle)), "pas un ancien addon");
  const w2 = jeu(); await I.installe(w2, p, ferme); assert.ok(fs.existsSync(path.join(w2, "Interface/AddOns", n, "Code.lua")));
  const w3 = jeu(), avant = photo(w3); fs.rmSync(path.join(path.dirname(p.bigiui), n, "Code.lua"));
  await assert.rejects(I.installe(w3, p, ferme), new RegExp(`Paquet ${n} incomplet`)); assert.deepEqual(photo(w3), avant);
});

test("historique WIM : comptes séparés, fichier abîmé, retrait après reprise", async () => {
  // dossiers comme dans le jeu : royaume numérique, personnage « Nom-Suite » ; un troisième compte a un WIM.lua sans message
  const p = paquet(), w = jeu({ comptes: ["COMPTE1", "COMPTE2", "COMPTE3"] }), perso = (c, n) => ecrit(path.join(w, `WTF/Account/${c}/93/${n}/AddOns.txt`), "");
  fs.rmSync(path.join(w, "WTF/Account/COMPTE1/Royaume"), { recursive: true }); fs.rmSync(path.join(w, "WTF/Account/COMPTE2/Royaume"), { recursive: true });
  perso("COMPTE1", "Testeur-Essai"); perso("COMPTE1", "Double-Un"); perso("COMPTE2", "Autre-Essai"); perso("COMPTE2", "Double-Deux");
  ecrit(path.join(w, "WTF/Account/COMPTE3/SavedVariables/WIM.lua"), "WIM3_History = {\n}\n");
  await I.installe(w, p, ferme);
  assert.ok(!fs.existsSync(path.join(w, "Interface/AddOns/BIGILUA_WIM/Historique3.lua")));
  const { lua, lauxlib, lualib, to_luastring } = createRequire(import.meta.url)("fengari");
  // avant, apres : ce que rend UnitFullName au chargement, puis à la connexion
  const joue = (n, avant, apres) => {
    const L = lauxlib.luaL_newstate(); lualib.luaL_openlibs(L);
    const rend = (x) => `UnitFullName = function() return ${x.map((v) => (v === null ? "nil" : JSON.stringify(v))).join(", ")} end\n`;
    const src = `${rend(avant)}local cb\nCreateFrame = function() return { RegisterEvent = function(_, e) assert(e == "PLAYER_LOGIN") end, SetScript = function(_, _, f) cb = f end } end\n(function()\n${lire(w, "Interface/AddOns/BIGILUA_WIM", n)}\nend)()\ntot = WIM3_History and "oui" or "non"\n${rend(apres)}if cb then cb() end\nr = tot .. "|" .. (WIM3_History and WIM3_History[""].Testeur.Ami[1].msg or "rien")`;
    assert.equal(lauxlib.luaL_dostring(L, to_luastring(src)), 0, lua.lua_tojsstring(L, -1));
    lua.lua_getglobal(L, to_luastring("r")); return lua.lua_tojsstring(L, -1).split("\n")[0];
  };
  const T = ["Testeur", "Essai"], A = ["Autre", "Essai"];
  assert.equal(joue("Historique1.lua", T, T), "oui|Salut", "connu dès le chargement");
  assert.equal(joue("Historique1.lua", ["Testeur", null], T), "non|Salut", "suite connue à la connexion");
  assert.equal(joue("Historique1.lua", [null], T), "non|Salut");
  assert.equal(joue("Historique1.lua", ["Testeur", null], ["Testeur", null]), "non|Salut", "jamais connue, nom propre à ce compte");
  assert.equal(joue("Historique1.lua", ["Double", null], ["Double", null]), "non|rien", "même prénom dans deux comptes : rien au hasard");
  assert.equal(joue("Historique1.lua", ["Double", "Un"], ["Double", "Un"]), "oui|Salut"); assert.equal(joue("Historique1.lua", ["Double", "Deux"], ["Double", "Deux"]), "non|rien");
  assert.equal(joue("Historique1.lua", A, A), "non|rien"); assert.equal(joue("Historique2.lua", T, T), "non|rien"); assert.equal(joue("Historique2.lua", A, A), "oui|Salut");
  assert.equal(await I.nettoieWim(w, ferme), false, "pas encore reprise");
  const plusTard = new Date(Date.now() + 5000), repris = (c) => { const f = path.join(w, `WTF/Account/${c}/SavedVariables/BIGILUA.lua`); ecrit(f, 'BIGILUA_DB = {\n["wimRepris"] = 1700000000,\n}\n'); fs.utimesSync(f, plusTard, plusTard); };
  repris("COMPTE1"); assert.equal(await I.nettoieWim(w, ferme), false, "le second compte n'a pas encore lu sa copie");
  repris("COMPTE2");
  assert.equal(await I.nettoieWim(w, { ouvert: async () => true }), false);
  assert.equal(await I.nettoieWim(w, ferme), true, "le compte sans message ne bloque pas"); assert.ok(!noms(w).includes("BIGILUA_WIM"));

  const w3 = jeu(); ecrit(path.join(w3, "WTF/Account/COMPTE1/SavedVariables/WIM.lua"), 'WIM3_History = {\n["a"] = {{{\n');
  const r = await I.installe(w3, p, ferme); assert.equal(r.wimIllisible, true); assert.ok(!noms(w3).includes("BIGILUA_WIM"));
});

test("plusieurs clients : voisins Forever trouvés, autres versions du jeu ignorées", async () => {
  const w = jeu(), racine = path.dirname(w);
  ecrit(path.join(racine, "_forever_test_", ".flavor.info"), "Product Flavor!STRING:0\nwowf\n");
  ecrit(path.join(racine, "_classic_era_", ".flavor.info"), "Product Flavor!STRING:0\nwow_classic_era\n");
  const l = I.clients([w, path.join(racine, "_forever_test_")], w);
  assert.deepEqual(l.map((c) => [c.nom, c.actif]), [["_forever_", true], ["_forever_test_", false]]);
  await I.installe(l[1].dir, paquet(), ferme);
  assert.deepEqual(I.clients([w], w).map((c) => c.installe), [false, true]);
  await assert.rejects(I.installe(path.join(racine, "_classic_era_"), paquet(), ferme), /non reconnu/);
});

test("jeu ouvert : autre client qui démarre ou se ferme relu, chemin toujours illisible = ouvert", { skip: process.platform !== "win32" }, async () => {
  const w = jeu(), ici = ["Wow.exe", path.join(w, "Wow.exe")], autre = ["Wow.exe", "J:\\Autre\\Wow.exe"], flou = ["Wow.exe", ""];
  const joue = async (...suite) => { let n = 0; const r = await I.jeuOuvert(w, { pause: 1, programmes: async () => suite[Math.min(n++, suite.length - 1)] }); return [r, n]; };
  assert.deepEqual(await joue([]), [false, 1]); assert.deepEqual(await joue([autre]), [false, 1]); assert.deepEqual(await joue([flou, ici]), [true, 1]);
  assert.deepEqual(await joue([flou], [autre]), [false, 2]); assert.deepEqual(await joue([flou, autre], []), [false, 2]); assert.deepEqual(await joue([flou], [ici]), [true, 2]);
  assert.deepEqual(await joue([flou]), [true, 3]);
});

test("jeu ouvert : détection réelle par le chemin du programme (Windows)", { skip: process.platform !== "win32" }, async () => {
  const w = jeu();
  assert.equal(await I.jeuOuvert(w), false);
  fs.copyFileSync(path.join(process.env.SystemRoot, "System32", "PING.EXE"), path.join(w, "Wow.exe"));
  const p = spawn(path.join(w, "Wow.exe"), ["-n", "30", "127.0.0.1"], { stdio: "ignore" });
  await new Promise((ok) => p.once("spawn", ok));
  try { assert.equal(await I.jeuOuvert(w), true); assert.equal(await I.jeuOuvert(jeu()), false); } finally { const fin = new Promise((ok) => p.once("exit", ok)); p.kill(); await fin; }
});
