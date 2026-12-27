// Relecture 20 : guide choisi dans l'app, progression illisible un instant, quête répétable, étapes laissées en route, sacs spéciaux.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "faux-wow"); fs.mkdirSync(process.env.BIGITOOLS_WOW_DIR, { recursive: true });
await loadChars();
const { Addon } = await import("./sim/addon.mjs");
const sim = await import("./sim/joueur.mjs");
const E = await import("../src/guides.js");
const P = await import("../src/guideplan.js");
after(cleanup);
const joueur = (key, guide) => {
  const g = sim.loadGuide(guide), p = new sim.Joueur({ key, ...sim.pickCharFor(g, guide), level: sim.Joueur.startLevel(g, guide) });
  p.prerequisitesOf(g); p.carryOver(g); p.save(); E.guideStart({ key, guide }); p.toCapital();
  return p;
};
const plan = (p, key) => P.guidePlan({ key, pos: p.pos, live: p.live, routes: false });
const suit = (A) => A.run("return BigiToolsSteps.Plan().id");
// petit guide écrit à la main
const petit = (A, p, steps, extra = {}) => { A.sync(p, p.clock); A.load({ v: 1, key: p.key, t: 1, cur: { id: "essai", title: "Essai", steps, ...extra } }); };

test("guide choisi dans l'app : le jeu quitte le suivant déjà commencé, puis garde l'avance prise en jeu", async () => {
  const key = "Choix-Essai", p = joueur(key, "h--1-6-durotar"), A = new Addon(); A.sync(p, p.clock);
  const d = await plan(p, key); assert.ok(d.next, "le guide a une suite");
  const run = (t) => A.run(`BigiToolsDB.chars["${key}"].guideCurrent = "${d.next.id}" BigiToolsDB.chars["${key}"].guideRuns = { ["${d.next.id}"] = { t = ${t}, done = {}, undone = {}, hist = {} } }`);
  const choisi = d.cur.ch; assert.ok(choisi > 0);
  run(choisi - 60); A.load(d); assert.equal(suit(A), d.cur.id, "le choix de l'app est plus récent");
  run(choisi + 60); A.load(d); assert.equal(suit(A), d.next.id, "le jeu est passé au suivant après ce choix");
  assert.equal(d.cur.at, undefined, "les étapes validées en jeu ne sont pas effacées");
});

test("progression illisible un instant : rien n'est effacé ; fichier abîmé : copie gardée", () => {
  const key = "Bloque-Essai", g = "h--1-6-durotar"; joueur(key, g);
  E.guideMark({ key, guide: g, step: 2 }); E.guideMark({ key, guide: g, step: 3 });
  const f = E.progressFile(key), lu = () => JSON.parse(fs.readFileSync(f, "utf8")), vrai = fs.readFileSync, texte = vrai(f, "utf8");
  const bloque = (n) => { fs.readFileSync = (x, ...r) => { if (String(x) === f && n-- > 0) throw Object.assign(new Error("occupé"), { code: "EBUSY" }); return vrai(x, ...r); }; };
  const autre = () => { const t = new Date(Date.now() + 5000 + Math.random() * 5000); fs.utimesSync(f, t, t); }; // l'autre processus vient d'écrire
  try {
    autre(); bloque(1); E.guideMark({ key, guide: g, step: 4 }); fs.readFileSync = vrai;
    assert.deepEqual(lu().completed, [`${g}:2`, `${g}:3`, `${g}:4`]);
    autre(); bloque(99); assert.equal(E.guideMark({ key, guide: g, step: 5 }).ok, false); fs.readFileSync = vrai;
    assert.equal(lu().current, g); assert.equal(E.guideSave({ key }).ok, true); assert.ok(lu().completed.includes(`${g}:2`) && lu().completed.includes(`${g}:5`));
  } finally { fs.readFileSync = vrai; }
  fs.writeFileSync(f, texte.slice(0, 40)); autre(); E.guideCurrent(key);
  assert.equal(vrai(`${f}.abime`, "utf8"), texte.slice(0, 40));
});

test("première lecture refusée : l'action échoue, le fichier reste entier", async () => {
  const key = "Premier-Essai", g = "h--1-6-durotar", f = E.progressFile(key), vrai = fs.readFileSync;
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify({ completed: [`${g}:2`], current: g }));
  fs.readFileSync = (x, ...r) => { if (String(x) === f) throw Object.assign(new Error("occupé"), { code: "EBUSY" }); return vrai(x, ...r); };
  try { const r = E.guideMark({ key, guide: g, step: 3 }); assert.equal(r.ok, false); assert.match(r.erreur, /EBUSY/); } finally { fs.readFileSync = vrai; }
  assert.deepEqual(JSON.parse(vrai(f, "utf8")).completed, [`${g}:2`]);
  assert.equal(E.guideMark({ key, guide: g, step: 3 }).ok, true); assert.deepEqual(JSON.parse(vrai(f, "utf8")).completed, [`${g}:2`, `${g}:3`]);
});

test("en jeu : une quête répétable reprise est de nouveau à faire", () => {
  const p = joueur("Repete-Essai", "h--1-6-durotar"), A = new Addon();
  petit(A, p, [{ i: 0, a: [{ t: "turnin", q: 4970, x: "Rendre" }] }, { i: 1, a: [{ t: "xp", l: 60, x: "Niveau 60" }] }]);
  A.run("BigiToolsSteps.TurnedIn(4970) SIM.log[4970] = { complete = false, objectives = {} }");
  assert.equal(A.run("BigiToolsSteps.Accepted(4970) local s = BigiToolsSteps.Tick(SIM.now) return s and s.i or -1"), 0);
});

test("en jeu : une étape laissée en route ne revient pas après un /reload", () => {
  const p = joueur("Route-Essai", "h--1-6-durotar"), A = new Addon();
  const at = (X) => ({ c: 1, X, Y: 0, r: 10 });
  const steps = [{ i: 0, a: [{ t: "accept", q: 11, x: "Prendre A", at: at(0) }], g: at(0) }, { i: 1, a: [{ t: "accept", q: 12, x: "Prendre B", at: at(4000) }], g: at(4000) }, { i: 2, a: [{ t: "accept", q: 13, x: "Prendre C", at: at(9000) }], g: at(9000) }];
  petit(A, p, steps); A.run("SIM.log[12] = { complete = false, objectives = {} }");
  const etape = (X) => A.run(`SIM.now = SIM.now + 5 local s = BigiToolsSteps.Tick(SIM.now, { c = 1, X = ${X}, Y = 0 }) return s and s.i or -1`);
  assert.equal(etape(4000), 2, "B prise sur place : A est laissée");
  const recharge = () => A.run("local d = BigiToolsDB SIM.sauve = d"), plan2 = () => A.load({ v: 1, key: p.key, t: 1, cur: { id: "essai", title: "Essai", steps } });
  recharge(); plan2();
  assert.equal(etape(6500), 2, "loin des deux, après /reload");
  assert.equal(etape(100), 0, "de retour à côté : reproposée");
});

test("sacs pleins, carquois libre : l'étape « Vendre » reste", async () => {
  const p = joueur("Carquois-Essai", "h--1-6-durotar"), A = new Addon();
  petit(A, p, [{ i: 0, a: [{ t: "vendor", x: "Vendre" }] }, { i: 1, a: [{ t: "xp", l: 60, x: "Niveau 60" }] }]);
  const etape = () => A.run("SIM.now = SIM.now + 1 return BigiToolsSteps.Tick(SIM.now).i");
  A.run("C_Container.GetContainerNumFreeSlots = function(b) if b == 0 then return 0, 0 elseif b == 1 then return 12, 1 end return 0, 0 end");
  assert.equal(etape(), 0);
  A.run("C_Container.GetContainerNumFreeSlots = function(b) if b == 1 then return 12, 0 end return 0, 0 end");
  assert.equal(etape(), 1);
});

test("mises à jour laissées au joueur : elles ne font pas revenir le cycle toutes les demi-heures", async () => {
  const { aPoser } = await import("../src/addons.js"), a = (o) => ({ addons: [{ key: "x", folders: ["X"], status: "update", ...o }] });
  assert.equal(aPoser(a({})), true);
  for (const o of [{ refusee: true }, { ancien: true }, { inferieure: true }, { status: "ok" }]) assert.equal(aPoser(a(o)), false, JSON.stringify(o));
  assert.equal(aPoser(null), false);
});
