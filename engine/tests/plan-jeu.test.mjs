// Guide suivi en jeu : le plan écrit par l'app (guideplan.js) et le vrai code de l'addon (Steps.lua, Arrow.lua), sans le jeu.
// 1) l'addon montre la même étape que l'app du début à la fin ; 2) la flèche pointe où il faut ; 3) l'app et le jeu se recalent.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

const WOW = path.join(TMP, "faux-wow"), ADDON = path.join(WOW, "Interface", "AddOns", "BigiTools");
fs.mkdirSync(ADDON, { recursive: true });
process.env.BIGITOOLS_WOW_DIR = WOW; // jamais le vrai dossier du jeu
await loadChars();
const { accord } = await import("./sim/accord.mjs");
const { Addon, AddonUI } = await import("./sim/addon.mjs");
const sim = await import("./sim/joueur.mjs");
const E = await import("../src/guides.js");
const P = await import("../src/guideplan.js");
after(cleanup);

const player = (key, guide, extra = {}) => {
  const g = sim.loadGuide(guide), ch = sim.pickCharFor(g, guide);
  const p = new sim.Joueur({ key, ...ch, level: sim.Joueur.startLevel(g, guide), ...extra });
  p.prerequisitesOf(g); p.carryOver(g); p.save();
  E.guideStart({ key, guide });
  p.toCapital();
  return p;
};

// guides très différents : Polestar et RestedXP, bas et haut niveau, métier, deux factions
for (const id of ["ps-horde-40-50-01b-riverglades", "ps-50-60-mount-hyjal", "h--1-6-durotar", "h--22-24-hillsbrad", "a--1-6-northshire", "ps-professions-first-aid"]) {
  test(`même étape en jeu que dans l'app : ${id}`, async () => {
    const r = await accord(id);
    assert.ok(r.shown > 5, `${r.shown} étapes suivies`);
    assert.deepEqual(r.diffs.slice(0, 3), []);
    assert.ok(r.targetDiffs.length <= 1, JSON.stringify(r.targetDiffs.slice(0, 3)));
  });
}

// règle des guides : ne jamais faire tuer des monstres qu'une quête proche demande, tant qu'elle n'est pas prise
test("en jeu aussi : la quête d'abord, les sangliers ensuite (Durotar)", async () => {
  const p = player("Q1", "h--1-6-durotar"), A = new Addon();
  let r = await p.state();
  for (let k = 0; k < 12 && r.step < 5; k++) { p.moveTo(r); p.doStep(r, r.guideId); if (r.step === 1) break; r = await p.state(); }
  A.sync(p, p.clock); assert.ok(A.load(await P.guidePlan({ key: "Q1", pos: p.pos, live: p.live, routes: false })));
  const t = A.tick(p.tick(), p.pos);
  assert.match(t.lines.join(" | "), /Prendre « La dent tranchante »/);
  assert.match(t.lines.at(-1), /^Ensuite, tuer : Sanglier tacheté/);
  E.guideMark({ key: "Q1", step: r.step }); assert.notEqual((await p.state()).step, r.step, "même règle dans l'app");
  // « Fait » porte sur l'étape montrée (la quête), pas sur celle qui attend l'argent
  A.run("BigiToolsSteps.Done()"); assert.doesNotMatch(A.tick(p.tick(), p.pos).lines.join(" | "), /Prendre « La dent tranchante »/);
});

// ---------------------------------------------------------------- flèche
const scene = async () => {
  const p = player("F1", "ps-horde-40-50-01b-riverglades"), U = new AddonUI();
  U.sync(p, p.clock);
  const plan = await P.guidePlan({ key: "F1", pos: p.pos, live: p.live, routes: false });
  U.run(`BigiToolsPlans = { F1 = function() return ${P.toLua(plan)} end }`);
  const r = await p.state(), T = r.target;
  return { p, U, T, plan };
};
test("la flèche tourne avec le joueur, dans le bon sens, et se colore", async () => {
  // (l'aiguille rejoint sa direction en un dixième de seconde : une demi-seconde entre deux regards)
  const { U, T } = await scene();
  U.at({ cont: T.cont, X: T.X - 200, Y: T.Y }); // 200 yards au sud de la cible
  U.run('Fire("PLAYER_LOGIN")'); U.frame();
  let a = U.arrow();
  assert.ok(a.shown); assert.ok(Math.abs(a.rot) < 0.01, "regard au nord, cible au nord : tout droit"); assert.ok(a.green > 0.9 && a.red < 0.4, "verte");
  assert.match(U.texts(), /200 m/);
  U.at({ cont: T.cont, X: T.X - 200, Y: T.Y, facing: Math.PI / 2 }); U.frame(0.5); // il regarde à l'ouest : la cible est à sa DROITE
  assert.ok(Math.abs(U.arrow().rot + Math.PI / 2) < 0.01, `droite = rotation négative (${U.arrow().rot})`);
  U.at({ cont: T.cont, X: T.X, Y: T.Y - 200 }); U.frame(0.5); // cible à l'ouest, regard au nord : à GAUCHE
  assert.ok(Math.abs(U.arrow().rot - Math.PI / 2) < 0.01);
  U.at({ cont: T.cont, X: T.X + 200, Y: T.Y }); U.frame(0.5); // dans son dos
  a = U.arrow(); assert.ok(Math.abs(Math.abs(a.rot) - Math.PI) < 0.01); assert.ok(a.red > 0.9 && a.green < 0.4, "rouge");
});
test("l'aiguille de la boussole tourne en douceur, et le repère s'allume dans l'axe", async () => {
  const { U, T } = await scene();
  U.at({ cont: T.cont, X: T.X - 200, Y: T.Y }); U.run('Fire("PLAYER_LOGIN")'); U.frame(0.5);
  assert.ok(Math.abs(U.arrow().rot) < 0.01);
  U.at({ cont: T.cont, X: T.X - 200, Y: T.Y, facing: Math.PI / 2 });
  U.run("Frame(0.016)");
  const r = U.arrow().rot;
  assert.ok(r < -0.1 && r > -Math.PI / 2 + 0.2, `à mi-chemin après une image (${r})`);
  U.run("Frame(0.3)");
  assert.ok(Math.abs(U.arrow().rot + Math.PI / 2) < 0.01, "arrivée");
});
test("trajet le plus rapide en jeu : vol plutôt qu'une longue chevauchée, bateau, pierre de foyer prête, rien si la cible est à côté", async () => {
  const p = player("F2", "ps-horde-40-50-01b-riverglades"), U = new AddonUI();
  U.sync(p, p.clock);
  const plan = await P.guidePlan({ key: "F2", pos: p.pos, live: p.live, routes: false });
  assert.ok(plan.net && plan.net.n.length > 10 && plan.net.e.length > 10, "réseau de trajets joint au plan");
  // réseau à la main : maître de vol A près du joueur, vol vers B près du quai Q1 ; bateau Q1 -> Q2 (autre continent) ; auberge sur le 2e continent
  const net = { n: [
    { c: 0, X: 100, Y: 0, n: "Vol A", k: "vol" }, { c: 0, X: 5900, Y: 0, n: "Vol B", k: "vol" },
    { c: 0, X: 6000, Y: 0, n: "Quai 1", k: "quai" }, { c: 1, X: 0, Y: 0, n: "Quai 2", k: "quai" },
    { c: 1, X: 0, Y: 900, n: "Auberge test", k: "auberge" }],
    e: [[1, 2, 120, "vol"], [3, 4, 300, "bateau", "Bateau pour Quai 2"]], hs: 5, tp: [] };
  const via = (from, to, nt) => U.run(`local v = BigiToolsSteps.Via(${from}, ${to}${nt ? `, { ${nt.join(", ")} }` : ""}) if not v then return "rien" end return v.text`);
  U.run(`BigiToolsPlans = { F2 = function() return ${P.toLua({ ...plan, net })} end } SIM.hs = SIM.now`);
  U.run("BigiToolsSteps.Load()");
  assert.equal(via("{ c = 0, X = 0, Y = 0 }", "{ c = 0, X = 6000, Y = 300 }"), "Vol pour Vol B · Vol A", "6 km : vol");
  assert.equal(via("{ c = 0, X = 5950, Y = 0 }", "{ c = 1, X = 100, Y = 0 }"), "Bateau pour Quai 2 · Quai 1", "autre continent : bateau");
  assert.equal(via("{ c = 0, X = 0, Y = 0 }", "{ c = 0, X = 300, Y = 0 }"), "rien", "cible à côté : flèche normale");
  // vitesse mesurée sur monture (GetUnitSpeed, Arrow.lua) : prise en compte dans le temps du trajet
  const secs = () => U.run(`return math.floor(BigiToolsSteps.Via({ c = 0, X = 5950, Y = 0 }, { c = 1, X = 100, Y = 0 }).secs)`);
  const slow = secs();
  U.run(`function IsMounted() return true end function GetUnitSpeed() return 0, 21, 0, 0 end SIM.now = SIM.now + 5`); U.frame(0.6);
  assert.equal(U.run(`return BigiToolsDB.chars.F2.mountSpeed`), 21, "vitesse relevée sur monture");
  assert.ok(secs() < slow, `trajet plus court à 21 m/s (${secs()} s contre ${slow} s)`);
  U.run(`function IsMounted() return false end BigiToolsDB.chars.F2.mountSpeed = nil`);
  // vrais trajets de l'app : le maître de vol B est injoignable au sol depuis la cible (falaise, mer) : pas de vol vers lui
  assert.equal(via("{ c = 0, X = 0, Y = 0 }", "{ c = 0, X = 6000, Y = 300 }", [2, -1]), "rien", "vol inutile si l'arrivée ne mène pas à la cible");
  // pierre de foyer prête et liée là : elle gagne ; en recharge : bateau
  U.run(`SIM.hs = nil SIM.bind = "Auberge test" SIM.bag[6948] = 1`); U.frame(0.6); // un passage de l'addon relit le jeu (pierre, lieu de rappel)
  assert.equal(via("{ c = 0, X = 5950, Y = 0 }", "{ c = 1, X = 0, Y = 950 }"), "Pierre de foyer · Auberge test");
  // recharge globale d'un sort (1,5 s) : la pierre reste prête, la flèche ne change pas de route à chaque coup
  U.run(`SIM_CD = C_Container.GetItemCooldown C_Container.GetItemCooldown = function() return SIM.now, 1.5, 1 end`); U.frame(0.6);
  assert.equal(via("{ c = 0, X = 5950, Y = 0 }", "{ c = 1, X = 0, Y = 950 }"), "Pierre de foyer · Auberge test", "recharge globale");
  U.run(`C_Container.GetItemCooldown = SIM_CD`); U.frame(0.6);
  // la flèche affiche l'étape et mène au point à rejoindre (le vrai réseau du perso)
  U.run(`BigiToolsPlans = { F2 = function() return ${P.toLua(plan)} end } SIM.hs = SIM.now`);
  const T = (await p.state()).target;
  U.at({ cont: 1 - T.cont, X: T.cont === 1 ? 2000 : 1600, Y: T.cont === 1 ? 250 : -4400 }); U.run('Fire("PLAYER_LOGIN")'); U.frame(0.5);
  assert.match(U.texts(), / pour /, U.texts());
  assert.equal(U.arrow().shown, true);
});

test("zone de chasse : la flèche vise le point d'apparition le plus proche, la minicarte montre la zone", async () => {
  const p = player("F3", "h--1-6-durotar"), U = new AddonUI();
  U.sync(p, p.clock);
  // guide d'une étape : « tuer » pour une quête en cours ; point du guide T, zone de chasse de 3 points (calculée par l'app d'habitude)
  const T = { c: 1, X: 300, Y: -4700 }, Q = 99950;
  const plan = { v: 1, key: "F3", t: 1, cur: { id: "test-chasse", title: "Test", quests: {}, ek: [], steps: [
    { i: 1, a: [{ t: "complete", x: "Tuer : Mob test", q: Q, at: { ...T }, mz: [{ n: "Mob test", p: [T.X + 300, T.Y, T.X + 600, T.Y, T.X, T.Y + 900] }] }], g: { ...T }, z: "Durotar" }] } };
  U.run(`BigiToolsPlans = { F3 = function() return ${P.toLua(plan)} end }
    SIM.log[${Q}] = { complete = false, objectives = { { text = "Mob test : 0/8", finished = false, numFulfilled = 0, numRequired = 8 } } }
    Minimap = CreateFrame("Frame", "Minimap") Minimap.GetZoom = function() return 0 end Minimap.GetWidth = function() return 140 end Minimap.IsVisible = function() return true end
    function GetCVar() return "0" end`);
  U.at({ cont: T.c, X: T.X + 280, Y: T.Y }); U.run('Fire("PLAYER_LOGIN")'); U.frame(0.6); U.frame(0.5);
  assert.match(U.texts(), /Zone de chasse(\|r)? · Mob test/, U.texts());
  // plus loin : la flèche vise le point d'apparition le plus proche (à 600 m du point du guide), pas le point du guide
  U.at({ cont: T.c, X: T.X + 700, Y: T.Y + 5 }); U.frame(0.6); U.frame(0.5);
  const tg = U.run("local s = BigiToolsSteps.Tick(SIM.now, { c = SIM.cont, X = SIM.X, Y = SIM.Y }) return s.target.X .. ':' .. s.target.Y");
  assert.equal(tg, `${T.X + 600}:${T.Y}`);
  assert.ok(U.run(`local n = 0 for _, f in ipairs(FRAMES) do if f.kind == "Texture" and f.parent == Minimap and f.shown then n = n + 1 end end return n`) === 1, "le point de la zone à portée de la minicarte");
  // grande carte : les 3 points de la zone
  U.run(`C_Map = { GetBestMapForUnit = function() return 1411 end, GetMapPosFromWorldPos = function(c, v, map) return map, { x = (1000 - v.y) / 10000, y = (1000 - v.x) / 10000 } end }
    function CreateVector2D(x, y) return { x = x, y = y } end
    local canvas = CreateFrame("Frame", "Canvas") canvas.GetWidth = function() return 1000 end canvas.GetHeight = function() return 1000 end
    WorldMapFrame = CreateFrame("Frame", "WorldMapFrame") WorldMapFrame.GetCanvas = function() return canvas end
    WorldMapFrame.GetMapID = function() return 1411 end WorldMapFrame.GetCanvasScale = function() return 1 end`);
  U.frame(0.6); U.run("BigiToolsArrowWorldMap()");
  assert.equal(U.run(`local n = 0 for _, f in ipairs(FRAMES) do if f.kind == "Texture" and f.parent and f.parent ~= Minimap and f.parent ~= BigiToolsGuideFrame and f.shown and rawget(f, "a") == nil then n = n + 1 end end return n`), 3, "3 points de la zone sur la grande carte");
  // objectif fini : retour au point du guide
  U.run(`SIM.log[${Q}].objectives[1].finished = true SIM.log[${Q}].objectives[1].numFulfilled = 8 SIM.log[${Q}].complete = true`); U.frame(0.6);
  assert.doesNotMatch(U.texts(), /Zone de chasse/);
});

test("sur place, autre continent, donjon : la flèche ne ment pas", async () => {
  const { U, T, plan } = await scene();
  U.at({ cont: T.cont, X: T.X + 2, Y: T.Y }); U.run('Fire("PLAYER_LOGIN")'); U.frame();
  assert.match(U.texts(), /Sur place/);
  U.run(`BigiToolsPlans = { F1 = function() return ${P.toLua({ ...plan, net: undefined })} end } BigiToolsSteps.Load()`); // aucun passage connu
  U.at({ cont: 1 - T.cont, X: 0, Y: 0 }); U.frame();
  assert.equal(U.arrow().shown, false); assert.match(U.texts(), /Autre continent/);
  U.at({ cont: T.cont, X: 0, Y: 0, hidden: true }); U.frame();
  assert.equal(U.arrow().shown, false); assert.match(U.texts(), /donjon/);
  assert.equal(U.run("return BigiToolsDB.guideError and BigiToolsDB.guideError.err"), null);
});
test("la flèche suit les virages de la route, puis la cible", () => {
  const A = new Addon();
  // route en L : (0,0) -> (100,0) -> (100,100) ; cible au bout
  const aim = (X, Y) => A.run(`RT = RT or BigiToolsSteps.Route({ { 0, 0 }, { 100, 0 } }) local x, y, d = BigiToolsSteps.Aim({ X = ${X}, Y = ${Y} }, { X = 100, Y = 100 }, RT) return math.floor(x + 0.5) .. ";" .. math.floor(y + 0.5) .. ";" .. math.floor(d + 0.5)`);
  assert.equal(aim(10, 2).split(";").slice(0, 2).join(";"), "100;0", "vise le virage");
  assert.equal(aim(10, 2).split(";")[2], "190", "distance par la route, pas à vol d'oiseau");
  assert.equal(aim(92, 3).split(";").slice(0, 2).join(";"), "100;100", "virage atteint : vise la cible");
  assert.equal(aim(100, 60), "100;100;40");
  A.run("RT = nil"); assert.equal(aim(-400, 300).split(";").slice(0, 2).join(";"), "100;100", "loin de la route : tout droit");
});

test("la flèche garde le chemin : 1er tronçon, mur à contourner, chemin à rejoindre", () => {
  const A = new Addon();
  const at = (pts, t) => (X, Y) => A.run(`RT = RT or BigiToolsSteps.Route({ ${pts.map(([x, y]) => `{ ${x}, ${y} }`).join(",")} }) local x, y, d = BigiToolsSteps.Aim({ X = ${X}, Y = ${Y} }, { X = ${t[0]}, Y = ${t[1]} }, RT) return math.floor(x + 0.5) .. ";" .. math.floor(y + 0.5) .. ";" .. math.floor(d + 0.5)`);
  const xy = (s) => s.split(";").slice(0, 2).join(";");
  // cible à 40 m derrière un mur, chemin de 260 m par la porte : la flèche reste sur le chemin
  let aim = at([[0, 0], [0, 120], [40, 120]], [40, 0]);
  assert.equal(xy(aim(0, 20)), "0;120", "détour par la porte gardé");
  assert.equal(aim(0, 20).split(";")[2], "260", "distance par la porte");
  // 100 m à côté du chemin : on le rejoint au plus court au lieu de couper tout droit
  A.run("RT = nil");
  aim = at([[0, 0], [600, 0]], [600, 300]);
  assert.equal(xy(aim(200, 100)), "200;0", "rejoint le chemin");
  A.run("RT = nil"); assert.equal(xy(aim(200, 400)), "600;300", "trop loin du chemin : tout droit");
});

test("chemins du plan : arbres vers les prochaines étapes, chemin simple ensuite ; la flèche ne les lâche pas", async () => {
  const key = "S1", p = player(key, "ps-horde-40-50-01b-riverglades");
  const plan = await P.guidePlan({ key, pos: p.pos, live: p.live, routes: true });
  const A = new Addon();
  let last = null, nf = 0, nr = 0;
  const aimsAt = (X, Y, w) => A.run(`local x, y = BigiToolsSteps.Aim({ X = ${X}, Y = ${Y} }, { X = ${w.X}, Y = ${w.Y} }, RT) return x == ${w.X} and y == ${w.Y}`);
  for (const s of plan.cur.steps) {
    if (s.hid) continue;
    const w = s.g || (s.a || []).map((a) => a.at).find(Boolean);
    if (s.fx && w) {
      nf++;
      const n = s.fx.length / 3, X = (i) => (i ? s.fx[3 * i - 3] : w.X), Y = (i) => (i ? s.fx[3 * i - 2] : w.Y), Pa = (i) => s.fx[3 * i - 1];
      for (let i = 1; i <= n; i++) assert.ok(Pa(i) < i, `étape ${s.i} : point ${i} avant son parent`);
      const R = [0]; for (let i = 1; i <= n; i++) R[i] = Math.hypot(X(i) - X(Pa(i)), Y(i) - Y(Pa(i))) + R[Pa(i)];
      // posé sur n'importe quel point de l'arbre (arrivée quelconque) : la flèche suit l'arbre, sauf si c'est quasi tout droit
      A.run(`RT = BigiToolsSteps.Route(nil, { ${s.fx.join(",")} })`);
      const lost = [];
      for (let i = 1; i <= n; i += Math.max(1, Math.floor(n / 150))) {
        const direct = Math.hypot(X(i) - w.X, Y(i) - w.Y);
        if (direct > 25 && R[i] - direct > 30 && aimsAt(X(i), Y(i), w)) lost.push(i);
      }
      assert.deepEqual(lost, [], `étape ${s.i} : la flèche lâche l'arbre`);
      if (last && last.c === w.c) {
        let lo = Infinity; for (let i = 1; i <= n; i++) { const ax = X(i), ay = Y(i), bx = X(Pa(i)), by = Y(Pa(i)), vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((last.X - ax) * vx + (last.Y - ay) * vy) / (vx * vx + vy * vy || 1))); lo = Math.min(lo, Math.hypot(last.X - ax - k * vx, last.Y - ay - k * vy)); }
        assert.ok(lo < 70, `étape ${s.i} : le lieu de l'étape d'avant est à ${lo.toFixed(0)} m de l'arbre`);
      }
    } else if (s.rt && last && w) {
      nr++;
      assert.ok(Math.hypot(s.rt[0][0] - last.X, s.rt[0][1] - last.Y) < 2, `étape ${s.i} : le chemin part du lieu de l'étape d'avant`);
      // marche le long du chemin, tous les 10 m : la flèche ne doit jamais l'abandonner tant qu'il reste un virage devant
      const full = [...s.rt, [w.X, w.Y]], lost = [];
      A.run(`RT = BigiToolsSteps.Route({ ${s.rt.map(([x, y]) => `{ ${x}, ${y} }`).join(",")} })`);
      for (let j = 1; j < full.length; j++) {
        const [ax, ay] = full[j - 1], [bx, by] = full[j], L = Math.hypot(bx - ax, by - ay);
        for (let t = 0; t < L; t += 10) {
          const X = ax + ((bx - ax) * t) / L, Y = ay + ((by - ay) * t) / L;
          const ahead = full.slice(j, -1).some(([x, y]) => Math.hypot(x - X, y - Y) > 14);
          if (aimsAt(X, Y, w) && ahead && Math.hypot(w.X - X, w.Y - Y) > 25) lost.push(Math.round(t));
        }
      }
      assert.deepEqual(lost, [], `étape ${s.i} : la flèche lâche le chemin`);
    }
    if (w && !s.cw) last = w;
  }
  assert.ok(nf >= 8 && nr > 10, `assez de chemins vérifiés (${nf} arbres, ${nr} chemins)`);
});

// ---------------------------------------------------------------- aller-retour app <-> jeu
test("étapes validées en jeu reprises par l'app, « Retour » dans l'app respecté en jeu", async () => {
  const key = "S1", p = player(key, "h--1-6-durotar"), A = new Addon();
  A.sync(p, p.clock); A.load(await P.guidePlan({ key, pos: p.pos, live: p.live, routes: false }));
  const first = A.tick(p.tick(), p.pos).i;
  A.run("BigiToolsSteps.Done()"); // bouton « Fait » en jeu
  const second = A.tick(p.tick(), p.pos).i;
  assert.ok(second > first);
  // /reload : le fichier du jeu est relu par l'app
  const t = Number(A.run(`return BigiToolsDB.chars["${key}"].guideRuns["h--1-6-durotar"].done["s${first}"]`));
  assert.ok(t > 0, "heure gardée");
  const runs = { "h--1-6-durotar": { done: { [`s${first}`]: t } } };
  assert.equal(E.guideSyncGame({ key, runs }).added, 1);
  assert.equal(E.guideSyncGame({ key, runs }).added, 0, "une seule fois");
  assert.equal((await p.state()).step, second);
  // il revient en arrière dans l'app : le jeu oublie aussi, et l'ancien relevé ne refait pas l'étape
  E.guideBack({ key });
  E.guideSyncGame({ key, runs: { "h--1-6-durotar": { done: { [`s${first}`]: Math.floor(Date.now() / 1000) - 5 } } } });
  assert.equal((await p.state()).step, first);
  const plan = await P.guidePlan({ key, pos: p.pos, live: p.live, routes: false });
  assert.ok(plan.cur.at > 0);
  A.run(`BigiToolsDB.chars["${key}"].guideRuns["h--1-6-durotar"].done["s${first}"] = ${plan.cur.at - 5}`);
  A.load(plan);
  assert.equal(A.tick(p.tick(), p.pos).i, first);
});
test("bouton « Retour » en jeu : l'étape d'avant revient, même validée dans l'app", async () => {
  const key = "S2", p = player(key, "h--1-6-durotar");
  const a = (await p.state()).step;
  E.guideMark({ key, step: a });
  const b = (await p.state()).step, A = new Addon();
  A.sync(p, p.clock); A.load(await P.guidePlan({ key, pos: p.pos, live: p.live, routes: false }));
  assert.equal(A.tick(p.tick(), p.pos).i, b);
  assert.equal(A.run("return BigiToolsSteps.Back()"), true);
  assert.equal(A.tick(p.tick(), p.pos).i, a);
});

test("fichier du jeu : un plan par perso, écrit seulement si l'addon le connaît, lisible par Lua", async () => {
  assert.equal((await P.writePlan({ key: "S1" })).ok, false, "addon sans la flèche : rien écrit");
  assert.equal(fs.existsSync(path.join(ADDON, "Plan.lua")), false);
  fs.writeFileSync(path.join(ADDON, "Steps.lua"), "");
  assert.equal((await P.writePlan({ key: "S1" })).ok, true);
  const r = await P.writePlan({ key: "S2" });
  assert.ok(r.ok && r.changed && r.steps > 20);
  assert.equal((await P.writePlan({ key: "S2" })).changed, false, "rien de neuf : fichier intact");
  const A = new Addon();
  A.run(fs.readFileSync(path.join(ADDON, "Plan.lua"), "utf8"), "Plan.lua");
  assert.equal(A.run('return type(BigiToolsPlans["S1"]) .. type(BigiToolsPlans["S2"])'), "functionfunction");
  E.guideStart({ key: "S2", guide: null });
  await P.writePlan({ key: "S2" });
  assert.doesNotMatch(fs.readFileSync(path.join(ADDON, "Plan.lua"), "utf8"), /\["S2"\]/, "plus de guide : plus de plan");
});

test("guide présent dans Plan.lua : relu au démarrage, pour savoir si un /reload est nécessaire", async () => {
  const { planOnDisk, planFile } = await import("../src/guideplan.js");
  const f = planFile(), old = fs.existsSync(f) ? fs.readFileSync(f) : null;
  assert.ok(path.resolve(f).startsWith(path.resolve(TMP)), "jamais dans le vrai jeu");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, 'BigiToolsPlans = {}\nBigiToolsPlans["Bob-Ici"] = function() return {v=1,key="Bob-Ici",t=1,cur={id="g1",title="Guide 1",steps={}}} end\n');
  try { assert.deepEqual([...planOnDisk()], [["Bob-Ici", { id: "g1", title: "Guide 1" }]]); } finally { if (old) fs.writeFileSync(f, old); else fs.rmSync(f); }
});

test("rampe en colimaçon : la flèche suit l'étage du joueur, et n'annonce pas l'arrivée trente mètres dessous", () => {
  const A = new Addon();
  // trois tours de rampe de six mètres de rayon, de la hauteur 0 à 30 ; la cible est en haut, à l'aplomb du bas
  const vise = (x, y, z) => A.run(`local S, pts = BigiToolsSteps, {}
    for i = 0, 24 do local a = i / 24 * 6 * math.pi pts[i + 1] = { 6 * math.cos(a), 6 * math.sin(a), i / 24 * 30 } end
    local rt = S.Route(pts) local _, _, d = S.Aim({ c = 1, X = ${x}, Y = ${y}, z = ${z} }, { X = 7, Y = 0 }, rt) return d`);
  const bas = vise(6, 0, 0), milieu = vise(-6, 0, 15), haut = vise(6, 0, 30);
  assert.ok(bas > 95, `au pied : ${bas}`);
  assert.ok(milieu > 40 && milieu < 70, `à mi-hauteur : ${milieu}`);
  assert.ok(haut < 5, `en haut : ${haut}`);
  assert.ok(vise(6, 0, "nil") < 5, "étage inconnu : comme avant, la distance à plat");
});
