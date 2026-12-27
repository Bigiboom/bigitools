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

const T = await import("../src/travel.js"), K = await import("../src/knowledge.js"), { fixGuide } = await import("../src/guidefix.js");
const perso = (key, change) => { const { P } = K.dbs(), d = JSON.parse(P.prepare("SELECT data FROM character WHERE key = ?").get(key).data); change(d); P.prepare("UPDATE character SET data = ? WHERE key = ?").run(JSON.stringify(d), key); return d; };
test("quête rendue : plus jamais « à prendre » ; une quête répétable l'est encore", () => {
  const key = "Rendue-Essai"; joueur(key, "h--1-6-durotar");
  const rep = K.dbs().G.prepare("SELECT id, data FROM quest").all().find((r) => JSON.parse(r.data || "{}").specialFlags === 1).id;
  assert.equal(T.questPlan(key, 8).status, "à prendre");
  for (const forme of [(l) => l, (l) => Object.fromEntries(l.map((x, i) => [i + 1, x]))]) {
    perso(key, (d) => { d.completedQuests = forme([8, rep]); d.quests = []; });
    const p = T.questPlan(key, 8); assert.equal(p.status, "rendue"); assert.equal(T.stepTarget(p, null), null);
    assert.equal(T.questPlan(key, rep).status, "à prendre", "répétable");
  }
});
test("« à faire » : une vraie apparition, jamais une moyenne", () => {
  const key = "Rendue-Essai"; let vues = 0;
  for (const id of [17, 6442, 834, 835, 790]) {
    const p = T.questPlan(key, id); if (!p.doit.length) continue;
    p.next = "faire"; const c = T.stepTarget(p, p.doit[0]); vues++;
    assert.ok(p.doit.some((q) => q.wx === c.wx && q.wy === c.wy && q.x === c.x && q.y === c.y), `quête ${id}`);
  }
  assert.ok(vues >= 3);
});
test("quête donnée par un objet : son origine est dite", () => {
  const l = K.dbs().G.prepare("SELECT id, data FROM quest").all().filter((r) => { const s = JSON.parse(r.data || "{}").startedBy; return s && !Array.isArray(s) && s["3"]; });
  assert.ok(l.length > 100); assert.ok(l.slice(0, 40).every((r) => K.questInfo(r.id).startedBy.items.length > 0));
});
test("guides corrigés : une prise de quête ne change pas de public", () => {
  const D = new URL("../data/guides/rxp/", import.meta.url); let n = 0;
  for (const f of fs.readdirSync(D).filter((x) => x.endsWith(".json"))) {
    const src = JSON.parse(fs.readFileSync(new URL(f, D), "utf8")); if (!src.steps?.[0]?.actions) continue;
    const g = fixGuide(src);
    g.steps.forEach((st, i) => { for (const a of st.actions) if (a.moved) { n++; const de = JSON.stringify(src.steps[a.moved.from].cond || []), ici = JSON.stringify(st.cond || []); assert.ok(de === ici || (ici === "[]" && !de.includes("skip") && a.cond), `${f}, quête ${a.id} : étape ${a.moved.from} vers ${i}`); } });
  }
  assert.ok(n > 20);
});
test("points de vol : un continent jamais relevé n'est pas pris pour un continent sans vols", () => {
  const key = "Rendue-Essai", G = K.dbs().G, horde = perso(key, () => {}).faction === "Horde";
  const l = G.prepare("SELECT id, continent_id c, x, y FROM taxi_node WHERE continent_id IN (0, 1) AND (flags & 1024) != 0 AND (flags & ?) != 0").all(horde ? 2 : 1), kal = l.filter((t) => t.c === 1), est = l.filter((t) => t.c === 0);
  perso(key, (d) => { d.taxiMaps = { 1414: kal.map((t) => t.id) }; delete d.taxiNames; d.bind = null; d.spells = []; });
  const loin = est.flatMap((a) => est.map((b) => [a, b, Math.hypot(a.x - b.x, a.y - b.y)])).sort((a, b) => b[2] - a[2])[0];
  const r = T.route(key, { cont: 0, wx: loin[0].x, wy: loin[0].y }, { cont: 0, wx: loin[1].x, wy: loin[1].y, name: "Essai" });
  assert.ok(r.steps.some((s) => /vol/i.test(s.mode || s.text)), JSON.stringify(r.steps?.map((s) => s.text))); assert.ok(r.warnings.some((w) => /pas encore relevés/.test(w)));
});
