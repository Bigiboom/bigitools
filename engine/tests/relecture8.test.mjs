// Défauts trouvés à la seconde relecture : chaque essai échoue sur le code d'avant la correction. Réseau simulé, faux jeu.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { TMP, cleanup } from "./env.mjs";

const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const WOW = path.join(TMP, "monde8", "_forever_"), AD = path.join(WOW, "Interface", "AddOns"), SAUVE = path.join(TMP, "sauvegardes8");
fs.mkdirSync(AD, { recursive: true }); fs.mkdirSync(SAUVE, { recursive: true });
process.env.BIGITOOLS_WOW_DIR = WOW; process.env.BIGITOOLS_BACKUPS = SAUVE;
const zips = {}, cf = {}, vrai = globalThis.fetch;
let horsLigne = false, charges = 0;
globalThis.fetch = async (u) => {
  u = String(u);
  if (horsLigne) throw new TypeError("fetch failed");
  if (u.startsWith("https://api.cfwidget.com/")) { const k = u.split("/").pop(), p = Object.values(cf).find((x) => x.slug === k || String(x.id) === k); return p ? new Response(JSON.stringify({ id: p.id, title: p.slug, urls: { curseforge: `https://www.curseforge.com/wow/addons/${p.slug}` }, files: p.files })) : new Response("", { status: 404 }); }
  if (u.startsWith("https://edge.forgecdn.net/")) { charges++; return new Response(fs.readFileSync(zips[decodeURIComponent(u.split("/").pop())])); }
  throw new Error(`réseau interdit ${u}`);
};
after(() => { globalThis.fetch = vrai; cleanup(); });
const I = await import("../src/bigiui.js"), P = await import("../src/navpack.js"), { nav } = await import("../src/navgrid.js");
const neuf = () => import(`../src/addons.js?essai=${Math.random()}`); // sans mémoire des fiches déjà lues
const toc = (v, i = "16001", id = "") => `## Interface: ${i}\n## Title: X\n## Version: ${v}\n${id ? `## X-Curse-Project-ID: ${id}\n` : ""}`;
const jour = (n) => new Date(Date.now() + n * 864e5).toISOString();
const TAR = process.env.SystemRoot ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar";
function zip(nom, contenu) { const s = path.join(TMP, `z-${nom}`); for (const [f, t] of Object.entries(contenu)) ecrit(path.join(s, f), t); zips[nom] = path.join(TMP, nom); execFileSync(TAR, ["-a", "-cf", zips[nom], "-C", s, "."]); }
const fichier = (id, name, display, uploaded_at) => ({ id, name, display, type: "release", versions: ["1.60.1"], uploaded_at });
const version = (n) => /Version: (.*)/.exec(fs.readFileSync(path.join(AD, n, `${n}.toc`), "utf8"))[1];
const ligne = (c, k) => c.addons.find((x) => x.key === k);
const sansZip = process.platform === "linux" && "tar ne lit pas les zips";

test("1. addon marqué 16002 seul : accepté", { skip: sansZip }, async () => {
  const A = await neuf(); zip("aa.zip", { "Aa/Aa.toc": toc("2.0", "16002") }); cf.aa = { id: 1001, slug: "aa", files: [fichier(1, "aa.zip", "2.0", jour(-1))] };
  assert.equal((await A.install("aa")).ok, true); A.uninstall("aa");
  zip("ar.zip", { "Ar/Ar.toc": toc("2.0", "110207") }); cf.ar = { id: 1009, slug: "ar", files: [fichier(9, "ar.zip", "2.0", jour(-1))] };
  await assert.rejects(A.install("ar"), /aucun dossier compatible/);
});

test("2. cartes de marche : refaites si l'interface du jeu change ou si un fichier manque", { skip: !nav(2991) && "pas de carte de Zéphras" }, () => {
  const d = path.join(TMP, "nav8"), z = path.join(d, "BigiTools_Nav_Zephras"), info = path.join(TMP, "monde8", ".build.info"); fs.mkdirSync(d);
  const fait = () => { const r = P.packAll(d); return !r[2991].same; };
  assert.equal(fait(), true); assert.equal(fait(), false, "rien n'a changé");
  fs.rmSync(path.join(z, "Data1.lua")); assert.equal(fait(), true); assert.ok(fs.existsSync(path.join(z, "Data1.lua")));
  ecrit(info, "Branch!STRING:0|Version!STRING:0|Product!STRING:0\neu|1.60.2.80000|wowf\n");
  try { assert.equal(fait(), true); assert.match(fs.readFileSync(path.join(z, "BigiTools_Nav_Zephras.toc"), "utf8"), /^## Interface: 16002$/m); assert.equal(fait(), false); } finally { fs.rmSync(info); }
});

test("3. addon mis à jour hors de BigiTools : jamais remplacé par une version plus ancienne", { skip: sansZip }, async () => {
  zip("b10.zip", { "Bb/Bb.toc": toc("1.0") }); zip("b11.zip", { "Bb/Bb.toc": toc("1.1") });
  cf.bb = { id: 1003, slug: "bb", files: [fichier(10, "b10.zip", "1.0", jour(-20))] };
  await (await neuf()).install("bb");
  const rf = path.join(TMP, "addons-registry.json"), r = JSON.parse(fs.readFileSync(rf, "utf8")); r.bb.installedAt = jour(-10); fs.writeFileSync(rf, JSON.stringify(r));
  const f = path.join(AD, "Bb", "Bb.toc"); fs.writeFileSync(f, toc("1.2")); fs.utimesSync(f, new Date(jour(-6)), new Date(jour(-6))); // date gardée par l'autre application
  cf.bb.files.push(fichier(11, "b11.zip", "1.1", jour(-5)));
  const A = await neuf(), c = await A.checkUpdates();
  assert.deepEqual([ligne(c, "bb").installed, ligne(c, "bb").status], ["1.2", "ok"]);
  await A.updateAll({ check: c, auto: true }); assert.equal(version("Bb"), "1.2");
  cf.bb.files.push(fichier(12, "b11.zip", "1.3", jour(1))); assert.equal(ligne(await (await neuf()).checkUpdates(), "bb").status, "update", "une vraie nouveauté reste proposée");
  A.uninstall("bb");
});

test("4. module retiré par l'auteur : mis en sauvegarde avec l'ancienne version, pas de mise à jour sans fin", { skip: sansZip }, async () => {
  zip("c1.zip", { "Cc/Cc.toc": toc("1.0", "16001", 1004), "Cc_Mod/Cc_Mod.toc": toc("1.0", "16001", 1004) }); zip("c2.zip", { "Cc/Cc.toc": toc("2.0", "16001", 1004) });
  cf.cc = { id: 1004, slug: "cc", files: [fichier(20, "c1.zip", "1.0", jour(-20))] };
  ecrit(path.join(AD, "Voisin", "Voisin.toc"), toc("1.0"));
  await (await neuf()).install("cc"); cf.cc.files.push(fichier(21, "c2.zip", "2.0", jour(1)));
  const A = await neuf(), avant = charges, r = await A.updateAll({ check: await A.checkUpdates(), auto: true });
  assert.deepEqual(r.updated[0].retires, ["Cc_Mod"]); assert.equal(r.remaining, 0);
  const c = await A.checkUpdates(); assert.equal(c.updates, 0); await A.updateAll({ check: c, auto: true }); assert.equal(charges - avant, 1);
  assert.deepEqual([version("Cc"), fs.existsSync(path.join(AD, "Cc_Mod")), fs.existsSync(path.join(AD, "Voisin"))], ["2.0", false, true]);
  assert.ok(A.listBackups().some((x) => x.folder === "Cc_Mod" && x.version === "1.0"));
  // échange coupé avant le retrait du module : tout revient
  const ici = (n) => path.join(AD, n), bk = path.join(SAUVE, "coupe-Cc"); ecrit(path.join(ici("Cc_Mod"), "Cc_Mod.toc"), toc("1.0")); ecrit(path.join(bk, "Cc.toc"), toc("1.0"));
  ecrit(path.join(TMP, "addons-echange.json"), JSON.stringify({ dossier: AD, etapes: [{ f: "Cc", ready: ici(".Cc.installation"), backup: bk, etape: "retrait" }, { f: "Cc_Mod", retire: true, ready: ici(".Cc_Mod.installation"), backup: path.join(SAUVE, "coupe-mod"), etape: "copie" }] }));
  assert.deepEqual(A.repareEchange(), ["Cc"]); assert.deepEqual([version("Cc"), version("Cc_Mod")], ["1.0", "1.0"]);
  // coupé après le dernier retrait : l'échange est gardé
  fs.rmSync(ici("Cc_Mod"), { recursive: true }); ecrit(path.join(bk, "Cc.toc"), toc("0.9")); ecrit(path.join(SAUVE, "coupe-mod", "Cc_Mod.toc"), toc("0.9"));
  ecrit(path.join(TMP, "addons-echange.json"), JSON.stringify({ dossier: AD, etapes: [{ f: "Cc", ready: ici(".Cc.installation"), backup: bk, etape: "retrait" }, { f: "Cc_Mod", retire: true, ready: ici(".Cc_Mod.installation"), backup: path.join(SAUVE, "coupe-mod"), etape: "retrait" }] }));
  assert.deepEqual(A.repareEchange(), []); assert.deepEqual([version("Cc"), fs.existsSync(ici("Cc_Mod"))], ["1.0", false]);
  A.uninstall("cc");
});

test("5. ancienne version restaurée : la version écartée ne revient pas seule, la suivante oui", { skip: sansZip }, async () => {
  for (const [n, v] of [["f1.zip", "1.0"], ["f2.zip", "2.0"], ["f3.zip", "3.0"]]) zip(n, { "Ff/Ff.toc": toc(v) });
  cf.ff = { id: 1006, slug: "ff", files: [fichier(30, "f1.zip", "1.0", jour(-20))] }; await (await neuf()).install("ff");
  cf.ff.files.push(fichier(31, "f2.zip", "2.0", jour(-1))); let A = await neuf(); await A.install("ff");
  assert.equal(A.restoreBackup(A.listBackups().find((x) => x.folder === "Ff" && x.version === "1.0").path).restored, "1.0");
  let c = await A.checkUpdates(); assert.equal(ligne(c, "ff").status, "update", "toujours proposée au clic"); assert.match(ligne(c, "ff").note, /sauvegarde/);
  await A.updateAll({ check: c, auto: true }); assert.equal(version("Ff"), "1.0");
  cf.ff.files.push(fichier(32, "f3.zip", "3.0", jour(1))); A = await neuf(); c = await A.checkUpdates();
  await A.updateAll({ check: c, auto: true }); assert.equal(version("Ff"), "3.0"); A.uninstall("ff");
});

test("6. hors ligne : mises à jour connues et rappel en jeu gardés", { skip: sansZip }, async () => {
  zip("g1.zip", { "Gg/Gg.toc": toc("1.0") }); cf.gg = { id: 1007, slug: "gg", files: [fichier(40, "g1.zip", "1.0", jour(-20))] };
  await (await neuf()).install("gg"); cf.gg.files.push(fichier(41, "g2.zip", "2.0", jour(1))); ecrit(path.join(AD, "BigiTools", "BigiTools.toc"), toc("1"));
  const enLigne = await (await neuf()).checkUpdates(); assert.equal(enLigne.updates, 1);
  horsLigne = true;
  try {
    const A = await neuf(), c = await A.checkUpdates();
    assert.deepEqual([c.updates, ligne(c, "gg").status, ligne(c, "gg").latest, c.checkedAt], [1, "update", "2.0", enLigne.checkedAt]);
    assert.match(fs.readFileSync(path.join(AD, "BigiTools", "Reminder.lua"), "utf8"), /to = "2\.0"/);
    const r = await A.updateAll({ check: c, auto: true }); assert.deepEqual(r.updated, []); assert.equal(version("Gg"), "1.0");
  } finally { horsLigne = false; }
  (await neuf()).uninstall("gg");
});

// ------------------------------------------------------------------ BigiUI
const addon = (b, n, v = "1.0") => { ecrit(path.join(b, n, `${n}.toc`), `${toc(v)}A.lua\n`); ecrit(path.join(b, n, "A.lua"), "--\n"); };
const LIV = path.join(TMP, "paquet8"); addon(LIV, "BigiTools", "2.0"); addon(LIV, "BIGILUA");
for (const f of ["Needs", "Reminder", "ItemTips", "Plan"]) ecrit(path.join(LIV, "BigiTools", `${f}.lua`), "-- vide\n");
const paquet = { bigitools: path.join(LIV, "BigiTools"), bigiui: path.join(LIV, "BIGILUA") }, ferme = { ouvert: async () => false };
const jeu = (n, ...l) => { const w = path.join(TMP, `jeu-${n}`, "_forever_"); ecrit(path.join(w, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n"); fs.mkdirSync(path.join(w, "Interface"), { recursive: true }); for (const a of l) addon(path.join(w, "Interface", "AddOns"), a); return w; };
const la = (w) => fs.readdirSync(path.join(w, "Interface", "AddOns")).sort();

test("7a. retour à l'ancienne interface : l'addon BigiTools reste dans le jeu, et l'écran le dit", async () => {
  for (const [nom, ...avant] of [["vierge"], ["plein", "Details"]]) {
    const w = jeu(nom, ...avant); await I.installe(w, paquet, ferme); ecrit(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "-- plan du joueur\n");
    const r = await I.revient(w, { ...ferme, collecte: true });
    assert.deepEqual(la(w), ["BigiTools", ...avant]); assert.equal(r.collecte, true); assert.equal(r.partiel, undefined);
    assert.equal(fs.readFileSync(path.join(w, "Interface/AddOns/BigiTools/Plan.lua"), "utf8"), "-- plan du joueur\n");
  }
  // coupure après la validation : fait à la reprise
  const w = jeu("coupe", "Details"), d = path.join(TMP, "jeu-coupe-image", "_forever_"); await I.installe(w, paquet, ferme);
  await I.revient(w, { ...ferme, collecte: true, crochet: (q) => { if (q === "validation") fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  await I.repare(d, ferme); assert.deepEqual(la(d), ["BigiTools", "Details"]);
  const racine = new URL("../../app/", import.meta.url), lit = (f) => fs.readFileSync(new URL(f, racine), "utf8");
  assert.match(lit("bigiui-ipc.js"), /revient\(await choisi\(dir\), \{[^}]*collecte: true/); assert.match(lit("renderer/bigiui.js"), /Addon BigiTools gardé dans le jeu/);
});

test("7b. BigiUI effacé à la main puis réinstallé : l'interface d'origine reste celle proposée", async () => {
  const w = jeu("efface", "Details", "Questie"); await I.installe(w, paquet, ferme);
  fs.rmSync(path.join(w, "Interface/AddOns/BIGILUA"), { recursive: true }); await I.installe(w, paquet, ferme);
  await I.revient(w, { ...ferme, collecte: true }); assert.deepEqual(la(w), ["BigiTools", "Details", "Questie"]);
  // rien à l'origine, addons ajoutés après avoir effacé BigiUI : ce sont eux qui reviennent
  const v = jeu("efface-vierge"); await I.installe(v, paquet, ferme); fs.rmSync(path.join(v, "Interface/AddOns/BIGILUA"), { recursive: true });
  addon(path.join(v, "Interface/AddOns"), "Details"); await I.installe(v, paquet, ferme); await I.revient(v, ferme); assert.deepEqual(la(v), ["BigiTools", "Details"]);
});

test("8. restes de copie : ni affichés ni gardés, sauf une opération en cours", async () => {
  const A = await neuf(), vieux = path.join(AD, ".Zz.installation"), frais = path.join(AD, ".Yy.restauration"), ecarte = path.join(AD, ".Xx.ecarte-1");
  for (const d of [vieux, frais, ecarte]) ecrit(path.join(d, "Z.toc"), toc("9"));
  const hier = new Date(Date.now() - 864e5); for (const d of [vieux, ecarte]) fs.utimesSync(d, hier, hier);
  assert.ok(!A.installed().some((p) => p.folders.some((f) => f.startsWith(".")))); A.repareEchange();
  assert.deepEqual([vieux, frais, ecarte].map((d) => fs.existsSync(d)), [false, true, true]);
});

// ------------------------------------------------------------------ troisième relecture
const vide = () => { fs.rmSync(AD, { recursive: true, force: true }); fs.mkdirSync(AD, { recursive: true }); fs.rmSync(path.join(TMP, "addons-registry.json"), { force: true }); };
const projetId = (n) => toc("5.0", "16001", n);

test("9. dossier renommé avec d'autres majuscules : l'addon reste, l'ancienne version est en sauvegarde", { skip: sansZip || process.platform !== "win32" }, async () => {
  vide(); zip("k1.zip", { "WeakThing/WeakThing.toc": toc("1.0", "16001", 2011) }); zip("k2.zip", { "Weakthing/Weakthing.toc": toc("2.0", "16001", 2011) });
  cf.kk = { id: 2011, slug: "kk", files: [fichier(60, "k1.zip", "1.0", jour(-9))] }; await (await neuf()).install("kk");
  cf.kk.files.push(fichier(61, "k2.zip", "2.0", jour(1))); const A = await neuf(), r = await A.install("kk");
  assert.equal(r.retires, undefined); assert.deepEqual(fs.readdirSync(AD), ["Weakthing"]); assert.equal(version("Weakthing"), "2.0");
  assert.ok(A.listBackups().some((x) => /^weakthing$/i.test(x.folder) && x.version === "1.0"));
});

test("10. module devenu un projet séparé, ou posé dans une autre version par une autre application : gardé", { skip: sansZip }, async () => {
  vide(); zip("e1.zip", { "Ee/Ee.toc": toc("1.0", "16001", 2013), "Ee_Map/Ee_Map.toc": toc("1.0", "16001", 2013), "Ee_Aide/Ee_Aide.toc": toc("1.0"), "Ee_Vieux/Ee_Vieux.toc": toc("1.0") });
  zip("e2.zip", { "Ee/Ee.toc": toc("2.0", "16001", 2013) });
  cf.ee = { id: 2013, slug: "ee", files: [fichier(70, "e1.zip", "1.0", jour(-9))] }; await (await neuf()).install("ee");
  ecrit(path.join(AD, "Ee_Map/Ee_Map.toc"), projetId(2014)); ecrit(path.join(AD, "Ee_Aide/Ee_Aide.toc"), toc("5.0"));
  cf.ee.files.push(fichier(71, "e2.zip", "2.0", jour(1))); const r = await (await neuf()).install("ee");
  assert.deepEqual(r.retires, ["Ee_Vieux"]); assert.deepEqual(fs.readdirSync(AD).sort(), ["Ee", "Ee_Aide", "Ee_Map"]); assert.equal(version("Ee_Map"), "5.0");
});

test("11. sauvegarde remise après « Retirer », ou module disparu remis : gardés par les mises à jour automatiques", { skip: sansZip }, async () => {
  vide(); zip("m1.zip", { "Mm/Mm.toc": toc("1.0", "16001", 2012), "Mm_Mod/Mm_Mod.toc": toc("1.0", "16001", 2012) }); zip("m2.zip", { "Mm/Mm.toc": toc("2.0", "16001", 2012) }); zip("m3.zip", { "Mm/Mm.toc": toc("3.0", "16001", 2012) });
  cf.mm = { id: 2012, slug: "mm", files: [fichier(80, "m1.zip", "1.0", jour(-9))] }; await (await neuf()).install("mm");
  cf.mm.files.push(fichier(81, "m2.zip", "2.0", jour(-1))); let A = await neuf(); assert.deepEqual((await A.install("mm")).retires, ["Mm_Mod"]);
  const remet = (f, v) => A.restoreBackup(A.listBackups().find((x) => x.folder === f && x.version === v).path), auto = async () => { const n = charges, c = await A.checkUpdates(); await A.updateAll({ check: c, auto: true }); return charges - n; };
  remet("Mm_Mod", "1.0"); assert.equal(await auto(), 0, "aucun téléchargement inutile"); assert.equal(version("Mm_Mod"), "1.0"); assert.equal(version("Mm"), "2.0");
  cf.mm.files.push(fichier(82, "m3.zip", "3.0", jour(1))); A = await neuf(); await auto(); assert.equal(version("Mm"), "3.0"); assert.equal(version("Mm_Mod"), "1.0"); assert.equal(await auto(), 0);
  cf.mm.files.pop(); fs.rmSync(path.join(AD, "Mm_Mod"), { recursive: true }); A = await neuf(); A.uninstall("mm"); remet("Mm", "1.0");
  assert.equal(await auto(), 0); assert.equal(version("Mm"), "1.0"); assert.equal((await A.checkUpdates()).updates, 1, "toujours proposée au clic");
  cf.mm.files.push(fichier(82, "m3.zip", "3.0", jour(1))); A = await neuf(); await auto(); assert.equal(version("Mm"), "3.0", "la version suivante arrive");
});

test("12. liste d'addons occupée pendant le retour : les autres gardent le choix du joueur, l'écran n'use pas les essais, l'abandon est dit", async () => {
  const w = jeu("occupe", "Details", "TradeSkillMaster", "TradeSkillMaster_AppHelper"), liste = (p) => path.join(w, "WTF/Account/1/Royaume", p, "AddOns.txt");
  for (const p of ["Lea-Un", "Lea-Deux"]) ecrit(liste(p), "Details: enabled\r\nTradeSkillMaster: enabled\r\n");
  await I.installe(w, paquet, ferme); const passe = new Date(Date.now() - 6e4); for (const p of ["Lea-Un", "Lea-Deux"]) fs.utimesSync(liste(p), passe, passe);
  const bloque = async (fn) => { const o = { copyFileSync: fs.copyFileSync, writeFileSync: fs.writeFileSync, renameSync: fs.renameSync };
    for (const k of Object.keys(o)) fs[k] = (...x) => { if (x.slice(0, 2).some((y) => /Lea-Deux[\\/]AddOns\.txt/.test(String(y)))) throw Object.assign(new Error("occupé"), { code: "EBUSY" }); return o[k](...x); };
    try { return await fn(); } finally { Object.assign(fs, o); } };
  assert.equal((await bloque(() => I.revient(w, { ...ferme, collecte: true }))).partiel, true);
  const f = liste("Lea-Un"), choix = "Details: enabled\r\nTradeSkillMaster: disabled\r\n"; ecrit(f, choix); const apres = new Date(Date.now() + 5000); fs.utimesSync(f, apres, apres);
  for (let i = 0; i < 8; i++) assert.equal((await bloque(() => I.repare(w, { ...ferme, compte: false }))).resultat, "partielle");
  const suite = []; while (I.etat(w).interrompu && suite.length < 9) suite.push((await bloque(() => I.repare(w, ferme))).resultat);
  assert.equal(suite.pop(), "abandonnee"); assert.ok(suite.length >= 3 && suite.every((x) => x === "partielle")); assert.equal(fs.readFileSync(f, "utf8"), choix);
});

test("13. retour coupé pendant la copie de l'addon BigiTools : aucun dossier en trop", async () => {
  const w = jeu("copie", "Details"), d = path.join(TMP, "jeu-copie-image", "_forever_"); await I.installe(w, paquet, ferme);
  await I.revient(w, { ...ferme, collecte: true, crochet: (q) => { if (q === "validation") fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  addon(path.join(d, "Interface"), "BigiTools.nouveau-abc12"); await I.repare(d, ferme);
  assert.ok(!fs.readdirSync(path.join(d, "Interface")).some((n) => /nouveau/.test(n))); assert.deepEqual(la(d), ["BigiTools", "Details"]);
});

test("14. le même message envoyé deux fois en 2 s compte deux fois, relu sans rien ajouter", async () => {
  const sv = path.join(WOW, "WTF/Account/1/SavedVariables"), { openPlayerDB } = await import("../src/db.js"), { ingestAll } = await import("../src/ingest.js");
  ecrit(path.join(sv, "BIGILUA.lua"), `BIGILUA_DB = { ["royaume"] = "Essai", ["messages"] = { ["double"] = { ["nom"] = "Double", ["l"] = { ${[1000, 1002, 1010].map((t) => `{ ["t"] = ${t}, ["s"] = "+1", ["p"] = "Testeur" }`).join(", ")} } } } }`);
  const n = () => { ingestAll({ force: true, log: null }); const d = openPlayerDB(); try { return d.prepare("SELECT COUNT(*) n FROM whisper WHERE contact = 'Double'").get().n; } finally { d.close(); } };
  assert.equal(n(), 3); assert.equal(n(), 3); fs.rmSync(path.join(sv, "BIGILUA.lua"));
});

// ------------------------------------------------------------------ après une coupure
// installation coupée entre les deux renommages : AddOns a disparu, tout est encore à côté
async function coupee(nom) {
  const w = jeu(`${nom}-avant`, "Details", "Questie"), d = path.join(TMP, `jeu-${nom}`, "_forever_"), f = "WTF/Account/1/Royaume/Lea-Un/AddOns.txt";
  ecrit(path.join(w, f), "Details: disabled\r\nQuestie: disabled\r\n");
  await I.installe(w, paquet, { ...ferme, crochet: (q, de) => { if (q === "renomme" && /AddOns\.nouveau-/.test(de) && !fs.existsSync(d)) fs.cpSync(w, d, { recursive: true, preserveTimestamps: true }); } });
  assert.ok(!fs.existsSync(path.join(d, "Interface/AddOns")) && I.etat(d).coupe);
  return { d, liste: path.join(d, f) };
}

test("15. partie jouée sans dossier AddOns après la coupure : les choix d'addons de chaque personnage reviennent", async () => {
  const { d, liste } = await coupee("vide"); ecrit(liste, "BigiTools: enabled\r\nquestie: enabled\r\n"); // le jeu a oublié Details
  assert.equal((await I.repare(d, ferme)).resultat, "annulee"); assert.deepEqual(la(d), ["Details", "Questie"]);
  assert.deepEqual(fs.readFileSync(liste, "utf8").split("\r\n").filter(Boolean), ["BigiTools: enabled", "questie: enabled", "Details: disabled"]);
  assert.ok(!fs.readdirSync(d).some((n) => /encours/.test(n)));
});

test("16. journal vide ou rempli de zéros : sa copie sert, la reprise a lieu", async () => {
  for (const abime of [Buffer.alloc(300), ""]) {
    const { d } = await coupee(`zero${abime.length}`), j = path.join(d, "Interface/BigiUI-installation.json"); fs.writeFileSync(j, abime);
    assert.equal(I.etat(d).coupe, true); assert.equal((await I.repare(d, ferme)).resultat, "annulee"); assert.deepEqual(la(d), ["Details", "Questie"]);
  }
  const w = jeu("sans-journal", "Details"); await I.installe(w, paquet, ferme); fs.writeFileSync(path.join(w, "Interface/BigiUI-installation.json"), Buffer.alloc(50));
  assert.deepEqual([I.etat(w).installe, I.etat(w).retour], [true, true]); await I.revient(w, ferme); assert.deepEqual(la(w), ["Details"]);
});

test("17. jeu lancé avant BigiTools après la coupure : dit une fois, puis repris dès que le jeu est fermé", { skip: process.platform !== "win32" }, async () => {
  const { createRequire } = await import("node:module"), { spawn } = await import("node:child_process"), ipc = createRequire(import.meta.url)("../../app/bigiui-ipc.js"), { d } = await coupee("ouvert");
  const root = path.join(TMP, "app8"), ici = new URL("../src/", import.meta.url); fs.cpSync(ici, path.join(root, "engine/src"), { recursive: true }); ecrit(path.join(root, "engine/package.json"), '{"type":"module"}');
  fs.cpSync(paquet.bigitools, path.join(root, "addon/BigiTools"), { recursive: true }); fs.cpSync(paquet.bigiui, path.join(root, "bigiui/BIGILUA"), { recursive: true });
  const exe = path.join(d, "Wow.exe"); fs.copyFileSync(path.join(process.env.SystemRoot, "System32", "PING.EXE"), exe); const p = spawn(exe, ["-n", "120", "127.0.0.1"], { stdio: "ignore" });
  const h = {}, recu = [], attend = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    await attend(500);
    const b = ipc({ app: { on() {}, quit() {} }, ipcMain: { handle: (c, f) => (h[c] = (x) => f(null, x)) }, shell: {}, root, wowDir: d, candidats: [], send: (c, x) => recu.push(x), pause: async () => () => {}, attente: 0, relance: 200 });
    await b.lancement(); await attend(1500); assert.deepEqual(recu, [{ type: "interrompue" }]);
    const vu = await h["bigiui:plan"]({ dir: d }); assert.deepEqual([vu.ok, vu.coupe, vu.ouvert, vu.refus], [true, true, true, undefined]);
    p.kill(); for (let i = 0; i < 100 && recu.length < 2; i++) await attend(200);
    assert.equal(recu[1].type, "reprise"); assert.equal(recu[1].resultat.resultat, "annulee"); assert.deepEqual(la(d), ["Details", "Questie"]);
  } finally { p.kill(); }
});

test("18. retrait d'un addon à plusieurs dossiers coupé après le premier : l'addon revient en entier", async () => {
  const noms = ["Zz", "Zz_A", "Zz_B"]; for (const n of noms) ecrit(path.join(AD, n, `${n}.toc`), toc("1.0", "16001", 1018));
  const src = `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module"; const r = fs.renameSync; fs.renameSync = (x, y) => { r(x, y); if (/[\\\\/]Zz/.test(x)) process.exit(9); }; syncBuiltinESMExports(); (await import(${JSON.stringify(new URL("../src/addons.js", import.meta.url).href)})).uninstall("cf-1018");`;
  const { spawnSync } = await import("node:child_process"), r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", src], { env: process.env, encoding: "utf8" });
  assert.equal(r.status, 9, r.stderr); const A = await neuf(); A.repareEchange(); assert.ok(noms.every((n) => fs.existsSync(path.join(AD, n, `${n}.toc`))));
  assert.equal(A.uninstall("cf-1018").movedToBackup.length, 3); assert.ok(!noms.some((n) => fs.existsSync(path.join(AD, n))));
});

test("19. source muette : trois essais, puis plus d'attente ; arrêt demandé : dernier résultat gardé", async () => {
  const noms = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"]; noms.forEach((n, i) => ecrit(path.join(AD, n, `${n}.toc`), toc("1.0", "16001", 1901 + i)));
  const f = globalThis.fetch; let n = 0; globalThis.fetch = async () => { n++; throw Object.assign(new Error("délai dépassé"), { name: "TimeoutError" }); };
  try {
    const A = await neuf(), c = await A.checkUpdates(); assert.equal(n, 3); assert.equal(c.addons.filter((x) => x.status === "error").length, 6);
    n = 0; const garde = await A.checkUpdates({ stop: () => true }); assert.equal(n, 0); assert.equal(garde.checkedAt, c.checkedAt);
  } finally { globalThis.fetch = f; for (const x of noms) fs.rmSync(path.join(AD, x), { recursive: true }); }
});

test("20. fiche pas encore prête (202) : panne passagère, oubliée à l'essai suivant", async () => {
  ecrit(path.join(AD, "Pp", "Pp.toc"), toc("1.0", "16001", 2020)); cf.pp = { id: 2020, slug: "pp", files: [fichier(50, "pp.zip", "2.0", jour(1))] };
  const f = globalThis.fetch, A = await neuf(); let pret = false;
  globalThis.fetch = async (u) => (pret ? f(u) : new Response(JSON.stringify({ message: "file d'attente" }), { status: 202 }));
  try { assert.match(ligne(await A.checkUpdates(), "cf-2020").note, /prépare la fiche/); pret = true; assert.equal(ligne(await A.checkUpdates(), "cf-2020").status, "update"); }
  finally { globalThis.fetch = f; fs.rmSync(path.join(AD, "Pp"), { recursive: true }); }
});

test("21. un fil officiel supprimé ne prive pas des autres hotfixes et n'est plus demandé", async () => {
  const f = globalThis.fetch, sauf = process.env.BIGITOOLS_HOTFIX, etat = path.join(process.env.BIGITOOLS_DATA, "updates.json"), avant = fs.existsSync(etat) ? fs.readFileSync(etat) : null; process.env.BIGITOOLS_HOTFIX = "0"; let mode = 404;
  fs.writeFileSync(etat, JSON.stringify({ topics: [111, 222], seenHotfixes: [], hotfixLen: {} }));
  globalThis.fetch = async (u) => (/search/.test(u) ? Response.json({ topics: [] }) : /t\/111\.json/.test(u) || mode === 500 ? new Response("", { status: mode })
    : Response.json({ post_stream: { posts: [{ id: 1, staff: true, cooked: "<p>December 30, 2026</p><p>Correctif important du jeu, texte assez long pour compter.</p>" }], stream: [1] } }));
  try {
    const U = await import("../src/updates.js"); await U.checkHotfixes({ integrate: false }); const st = JSON.parse(fs.readFileSync(etat, "utf8")); assert.deepEqual(st.topics, [222]); assert.ok(st.hotfixLen["2026-12-30"]);
    mode = 500; await assert.rejects(U.checkHotfixes({ integrate: false }), /500/); assert.deepEqual(JSON.parse(fs.readFileSync(etat, "utf8")).topics, [222]);
  } finally { globalThis.fetch = f; if (sauf === undefined) delete process.env.BIGITOOLS_HOTFIX; else process.env.BIGITOOLS_HOTFIX = sauf; if (avant) fs.writeFileSync(etat, avant); else fs.rmSync(etat, { force: true }); }
});

test("22. redémarrage du moteur : attend la fin d'une mise à jour d'addons et d'un remplacement du dossier", async () => {
  const { creePause } = await import("../src/pause.js"), P = creePause(); let fini; assert.equal(P.libre, true);
  P.suit("addons", new Promise((r) => (fini = r))); assert.equal(P.libre, false); fini(); await new Promise((r) => setImmediate(r)); assert.equal(P.libre, true);
  await P.pause(100); assert.equal(P.libre, false); P.reprise(); assert.equal(P.libre, true);
  assert.match(fs.readFileSync(new URL("../src/service.js", import.meta.url), "utf8"), /if \(PAUSE\.libre\) process\.exit\(0\)/);
});
