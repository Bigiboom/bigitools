// Carte de l'application : fond jamais vide, grottes sans aller-retour. Vrai app.js sur un écran factice.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ecran, dors } from "./fixtures/faux-ecran.mjs";

const { joue, el } = await ecran({ moteur: () => null });
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 300); });
const monde = `MAPV.world = { period: 200, height: 64, conts: { 1: { ox: 0, oy: 0, k: 1 } } }; MAPV.W = 800; MAPV.H = 600; MAPV.zones = []; MAPV.contCenter = {}; MAPV.drawnZone = null;`;

test("Fond : une tuile pas encore lue est remplacée par une plus large, puis par la bonne", async () => {
  const poses = [];
  el("#map-fond").getContext = () => ({ setTransform() {}, clearRect() {}, drawImage: (im, ...a) => poses.push([im.src, a]) });
  joue(monde + "MAPV.cx = 30.5; MAPV.cy = 30.5; MAPV.s = 64;");
  joue("fondDraw()"); assert.equal(poses.length, 0, "rien n'est encore lu");
  await dors(60);
  assert.ok(poses.some(([s]) => s.includes("c1/3/")), "bon niveau dessiné une fois lu");
  // zoom : le niveau 2 n'est pas lu, l'écran doit rester plein dès la première image
  poses.length = 0; joue("MAPV.s = 128; fondDraw()");
  const surface = poses.filter(([s, a]) => s.includes("c1/3/") && a.length === 8);
  assert.ok(surface.length >= 2, "morceaux du niveau plus large");
  const couvre = (x, y) => poses.some(([, a]) => { const [X, Y, L, H] = a.slice(-4); return x >= X && x <= X + L && y >= Y && y <= Y + H; });
  for (let x = 5; x < 800; x += 40) for (let y = 5; y < 600; y += 40) assert.ok(couvre(x, y), `trou en ${x},${y}`);
  // même vue : rien n'est redessiné
  await dors(60); poses.length = 0; joue("fondDraw()"); assert.equal(poses.length, 0);
});

test("Fond : la mémoire est bornée et une tuile absente est redemandée plus tard", async () => {
  joue("for (let i = 0; i < 400; i++) FOND.img.set('1/0/' + i, { el: {} }); FOND.rev++; fondDraw()");
  assert.ok(joue("FOND.img.size") <= joue("FOND.max") + 1);
  joue("MAPV.missing.set('1/0/9_9', Date.now())"); joue("fondTile('1/0/9_9', true)"); assert.equal(joue("FOND.img.has('1/0/9_9')"), false);
  joue("MAPV.missing.set('1/0/9_9', Date.now() - 61000)"); joue("fondTile('1/0/9_9', true)"); assert.equal(joue("FOND.img.has('1/0/9_9')"), true);
});

test("Repères : décalage et zoom dans la même formule", () => {
  const css = fs.readFileSync(new URL("../../app/renderer/styles.css", import.meta.url), "utf8");
  assert.ok(!/\/ var\(--s\)/.test(css), "plus de contre-mise à l'échelle");
  assert.ok((css.match(/var\(--x\) \* var\(--s\) \+ var\(--ox\)/g) || []).length >= 15);
  assert.ok(!/#map-world"\)\.style\.transform/.test(fs.readFileSync(new URL("../../app/renderer/app.js", import.meta.url), "utf8")));
});

test("Grottes : ni ouverture ni fermeture sur un état d'un instant, ✕ respecté, choix du joueur gardé", () => {
  joue(monde + `state.view = "map"; DMAP.key = null; MAPV.cave = null; MAPV.zones = [{ id: 1, cont: 1, type: 3, g: [0, 0, 10, 10] }]; MAPV.caves = [{ id: 7, cont: 1, g: [4, 4, 6, 6] }, { id: 8, cont: 1, g: [4.5, 4.5, 5.5, 5.5] }];
    globalThis.__o = []; showCave = (id, auto) => { MAPV.cave = { id, auto }; globalThis.__o.push(id); }; hideCave = () => { MAPV.cave = null; globalThis.__o.push(null); }; livePos = () => globalThis.__lv; globalThis.__lv = { mapID: 1, x: 50, y: 50 };`);
  const vrai = Date.now; let t = vrai(); Date.now = () => t;
  const pas = (ms, dedans) => { t += ms; joue(`LIVE.pages = { 1: { at: Date.now(), indoors: ${dedans} } }; caveAuto()`); }, vus = () => globalThis.__o;
  try {
    for (let i = 0; i < 20; i++) pas(300, i % 2 === 0);
    assert.deepEqual(vus(), [], "hésitation à l'entrée : rien ne bouge");
    pas(300, true); pas(1100, true); assert.deepEqual(vus(), [8]);
    pas(300, false); pas(2000, false); pas(300, true); assert.deepEqual(vus(), [8], "dehors 2 s : reste ouverte");
    globalThis.__lv = null; pas(9000, true); assert.deepEqual(vus(), [8], "signal coupé : reste ouverte"); globalThis.__lv = { mapID: 1, x: 50, y: 50 };
    globalThis.__lv.x = 42; pas(300, true); pas(1500, true); assert.deepEqual(vus(), [8, 7]);
    globalThis.__lv.x = 50; pas(300, true); pas(1500, true); assert.deepEqual(vus(), [8, 7], "niveau déjà ouvert gardé");
    joue("MAPV.caveNon = 7; MAPV.cave = null"); pas(300, true); const n = vus().length; joue("MAPV.caveNon = 8"); pas(3000, true); assert.equal(vus().length, n, "fermée à la main");
    joue("MAPV.cave = { id: 99, auto: false }; MAPV.caveNon = null"); pas(3000, true); assert.equal(joue("MAPV.cave.id"), 99, "choix du joueur");
  } finally { Date.now = vrai; }
});

test("Suivi : à la porte d'une ville, la zone affichée reste celle du joueur", () => {
  // deux rectangles qui se recouvrent : la ville (10 à 12) et la région autour (8 à 20) ; le joueur est au bord de la ville
  joue(monde + `MAPV.zones = [{ id: 1, name: "Ville", type: 3, cont: 1, g: [10, 10, 12, 12] }, { id: 2, name: "Région", type: 3, cont: 1, g: [8, 8, 20, 20] }];
    MAPV.cx = 11.9; MAPV.cy = 11.9; MAPV.s = 64; MAPV.anim = null; MAPV.follow = true; MAPV.zone = 1; state.key = "A";
    LIVE.state = { mapID: 1, x: 95, y: 95 }; LIVE.at = Date.now(); LIVE.since = Date.now() - 60000; LIVE.whoPage = true; LIVE.sur = "A";`);
  assert.ok(joue("livePos()"), "position en direct");
  joue("drawMap()"); assert.equal(joue("MAPV.zone"), 1);
  joue("MAPV.follow = false; drawMap()"); assert.equal(joue("MAPV.zone"), 2, "sans suivi, la zone au centre");
});

test("Fiche ouverte : retrouvée par son identité quand la liste change, fermée si elle a disparu", () => {
  const cle = "(p) => p.id";
  joue("MAPV.pin = { z: 1, i: 1 }"); joue(`pointGarde("pin", 1, [{ id: 7 }, { id: 8 }], [{ id: 5 }, { id: 7 }, { id: 8 }], ${cle})`); assert.deepEqual(joue("MAPV.pin"), { z: 1, i: 2 });
  joue(`pointGarde("pin", 1, [{ id: 5 }, { id: 7 }, { id: 8 }], [{ id: 5 }], ${cle})`); assert.equal(joue("MAPV.pin"), null);
});
