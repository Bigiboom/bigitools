// Règles des guides en jeu et dans l'application, sur de petits guides écrits à la main (relecture du 27/12/2026).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "faux-wow-regles");
fs.mkdirSync(process.env.BIGITOOLS_WOW_DIR, { recursive: true });
await loadChars();
const { Addon } = await import("./sim/addon.mjs");
const sim = await import("./sim/joueur.mjs");
const G = await import("../src/guides.js");
const P = await import("../src/guideplan.js");
after(cleanup);

// guide de quelques étapes chargé dans le vrai Steps.lua ; t(durée, X, Y) = { i, texte, enChemin, notes }
function jeu(steps, { plan = {}, etat = "" } = {}) {
  const A = new Addon();
  A.run(`SIM={now=1000,level=20,xp=0,xpMax=1000,money=0,bind="",map=1,log={},done={},bag={},equip={},free=2} BigiToolsKey="T" BigiToolsDB={chars={T={}}} ${etat}`);
  A.plan = { v: 1, key: "T", t: 1, cur: { id: "g", title: "G", quests: {}, ek: [], steps, ...plan } };
  A.load(A.plan);
  A.t = (dt, X, Y = 0, c = 1) => {
    const [i, texte, enChemin, notes] = A.run(`SIM.now=SIM.now+${dt} local s=BigiToolsSteps.Tick(SIM.now,{c=${c},X=${X},Y=${Y}}) if s.finished then return "fin\\1\\1\\1" end
      local function l(t) local o={} for _,x in ipairs(t) do o[#o+1]=type(x)=="table" and x.text or x end return table.concat(o," | ") end return s.i.."\\1"..l(s.lines).."\\1"..l(s.also).."\\1"..l(s.notes)`).split("\x01");
    return { i: i === "fin" ? i : Number(i), texte, enChemin, notes };
  };
  return A;
}
const suite = { i: 9, a: [{ t: "talk", x: "Suite", at: { c: 1, X: 3000, Y: 0 } }] };

test("vol pris en trois secondes : l'étape est faite une fois en vol, pas en s'éloignant à pied", () => {
  for (const taxi of [false, true]) {
    const A = jeu([{ i: 1, a: [{ t: "fly", x: "Prendre le vol", nd: 9 }], g: { c: 1, X: 0, Y: 0, r: 8 } }, suite], { etat: `function UnitOnTaxi() return ${taxi} end` });
    A.t(0, 100); for (let k = 0; k < 6; k++) A.t(0.5, 2);
    assert.equal(A.t(1, 40).i, taxi ? 9 : 1, taxi ? "en vol" : "à pied");
  }
});

test("étape « en même temps que » : montrée en chemin jusqu'à son repère, pas seulement jusqu'à la première quête", () => {
  const A = jeu([{ i: 1, cw: "fin", a: [{ t: "use", x: "Vendre en route", at: { c: 1, X: 900, Y: 0 } }] }, { i: 2, a: [{ t: "accept", x: "Q2", q: 2 }] },
    { i: 3, a: [{ t: "accept", x: "Q3", q: 3 }] }, { i: 4, lb: "fin", a: [{ t: "accept", x: "Q4", q: 4 }] }, suite]);
  assert.equal(A.t(1, 0).enChemin, "Vendre en route");
  A.run("SIM.log[2]={objectives={}}"); A.t(1, 0);
  const r = A.t(1, 0); assert.equal(r.i, 3); assert.equal(r.enChemin, "Vendre en route");
  A.run("SIM.log[3]={objectives={}} SIM.log[4]={objectives={}}"); A.t(1, 0);
  assert.equal(A.t(1, 0).enChemin, "", "repère atteint : elle s'efface");
});

test("pierre de foyer : cent soixante mètres à pied ne la valident pas ; partie en recharge, oui", () => {
  const A = jeu([{ i: 1, a: [{ t: "hs", x: "Pierre de foyer" }] }, suite]);
  A.t(0, 0); assert.equal(A.t(20, 160).i, 1);
  A.run("SIM.hs = SIM.now"); assert.equal(A.t(10, 700).i, 9);
});

test("objectif sans numéro : la quête entière, et le texte de ce qui manque", () => {
  const A = jeu([{ i: 1, a: [{ t: "complete", x: "Objectifs", q: 2 }] }, suite], { etat: 'SIM.log[2]={complete=false,objectives={{text="Dents : 5/5",finished=true,numFulfilled=5,numRequired=5},{text="Peaux : 0/8",finished=false,numFulfilled=0,numRequired=8}}}' });
  const r = A.t(1, 0); assert.equal(r.i, 1); assert.match(r.texte, /^Peaux/);
  A.run("SIM.log[2].complete=true"); A.t(1, 0); assert.equal(A.t(1, 0).i, 9);
});

test("« Disponible maintenant » attend aussi la quête préalable", () => {
  const A = jeu([{ i: 1, a: [{ t: "accept", x: "Prendre B", q: 2, pre: [1] }, { t: "talk", x: "Parler", at: { c: 1, X: 0, Y: 0, r: 8 } }] }, suite], { plan: { known: true, quests: { 1: { n: "Quête A" }, 2: { n: "Quête B" } } } });
  for (let k = 0; k < 14; k++) A.t(0.5, 2);
  A.t(1, 60); assert.equal(A.t(1, 60).i, 9);
  assert.doesNotMatch(A.t(1, 60).notes, /Quête B/);
  A.run("SIM.done[1]=true"); assert.match(A.t(1, 60).notes, /Quête B/);
});

test("« Retour » en jeu : remonte à une étape qui reste ouverte, et ne perd rien quand il n'y en a pas", () => {
  const A = jeu([{ i: 1, a: [{ t: "talk", x: "Maître", at: { c: 1, X: 0, Y: 0, r: 8 } }] }, { i: 2, a: [{ t: "accept", x: "Q5", q: 5 }] }, suite]);
  for (let k = 0; k < 14; k++) A.t(0.5, 2);
  A.t(1, 60); A.run("SIM.log[5]={objectives={}}"); assert.equal(A.t(1, 60).i, 9);
  assert.equal(A.run("return BigiToolsSteps.Back()"), true); assert.equal(A.t(0.5, 60).i, 1);
  const B = jeu([{ i: 2, a: [{ t: "accept", x: "Q5", q: 5 }] }, suite], { etat: "SIM.log[5]={objectives={}}" });
  assert.equal(B.t(1, 60).i, 9); assert.equal(B.run("return BigiToolsSteps.Back()"), false); assert.equal(B.t(0.5, 60).i, 9);
});

test("guide recommencé dans l'application : le jeu y revient, même si le suivant était commencé avant", () => {
  const A = jeu([suite], { plan: { at: 2000 } });
  A.plan.next = { id: "h", title: "H", quests: {}, ek: [], steps: [{ i: 7, a: [{ t: "accept", x: "Autre", q: 9 }] }] };
  for (const [t, id] of [[1500, "g"], [2100, "h"]]) {
    A.run(`SIM.now=2500 BigiToolsDB.chars.T.guideCurrent="h" BigiToolsDB.chars.T.guideRuns={h={t=${t}}}`); A.load(A.plan);
    assert.equal(A.run("return BigiToolsSteps.Plan().id"), id);
  }
});

// ---------------------------------------------------------------- application
const perso = async (key, id, level, step) => {
  const g = sim.loadGuide(id), p = new sim.Joueur({ key, ...sim.pickCharFor(g, id), level });
  p.prerequisitesOf(g); p.carryOver(g); p.save(); G.guideStart({ key, guide: id }); p.toCapital();
  if (step != null) G.guideGoto({ key, step });
  return { g, p };
};

test("« Fait » dans l'application : un « Retour » plus ancien relevé en jeu ne l'annule pas, un plus récent oui", async () => {
  const key = "R3", id = "h--1-6-durotar", { p } = await perso(key, id, 1), n = (await p.state()).step, s = Math.floor(Date.now() / 1000);
  G.guideMark({ key, step: n });
  assert.equal(G.guideSyncGame({ key, runs: { [id]: { undone: { [`s${n}`]: s - 60 } } } }).removed, 0);
  assert.notEqual((await p.state()).step, n);
  const plan = await P.guidePlan({ key, pos: p.pos, live: p.live, routes: false });
  assert.ok(plan.cur.steps.find((x) => x.i === n).d >= s, "l'heure part aussi dans le plan du jeu");
  G.guideSyncGame({ key, runs: { [id]: { undone: { [`s${n}`]: s + 60 } } } });
  assert.equal((await p.state()).step, n);
});

test("« Retour » dans l'application : l'étape ouverte n'est jamais celle que le jeu revalide", async () => {
  const key = "R4", id = "h--1-6-durotar", { p } = await perso(key, id, 1);
  let r = await p.state(); const n0 = r.step;
  for (let k = 0; k < 3; k++) { p.moveTo(r); p.doStep(r, id); r = await p.state(); }
  const avant = r.step; assert.notEqual(avant, n0);
  const b = await G.guideBack({ key, pos: p.pos, live: p.live }); assert.equal(b.ok, true);
  const apres = (await p.state()).step;
  if (b.step == null) assert.equal(apres, avant, "tout est fait pour de bon : rien ne bouge"); else assert.ok(apres <= b.step || apres === avant);
  G.guideSkip({ key, step: avant }); await p.state();
  assert.equal((await G.guideBack({ key, pos: p.pos, live: p.live })).step, avant, "une étape passée se rouvre");
  assert.equal((await p.state()).step, avant);
});

test("sous-zone du dernier /reload : ignorée quand la position arrive en direct", async () => {
  const key = "R5", id = "a--16-19-darkshore", { p } = await perso(key, id, 18, 94), n = (await p.state()).step;
  p.char.position = { ...p.char.position, subzone: "Auberdine" }; p.save();
  assert.equal((await p.state()).step, n);
});
