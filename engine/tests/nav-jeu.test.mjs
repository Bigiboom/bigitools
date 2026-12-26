// Chemins calculés EN JEU par la flèche (addon\BigiTools\Nav.lua, port de navgrid.js) : mêmes chemins que l'app.
// Cartes de navigation livrées (engine/data/nav, lues par navgrid.js).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { TMP, loadChars, cleanup } from "./env.mjs";

await loadChars();
after(cleanup);
const P = await import("../src/pathing.js");
const { nav } = await import("../src/navgrid.js");
const { NavSim } = await import("./sim/nav.mjs");
const PACK = await import("../src/navpack.js");
const skip = !(nav(0) && nav(1)) && assert.fail("cartes de engine/data/nav absentes");

const toW = ([bx, by]) => [(32 - by) * 533.33333, (32 - bx) * 533.33333];
const len = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
const near = (pts, [x, y]) => Math.min(...pts.slice(1).map(([bx, by], i) => { const [ax, ay] = pts[i], vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - k * vx, y - ay - k * vy); }));
// même chemin : chaque virage de l'un à moins de 10 m du tracé de l'autre, longueurs à 2 % près
// (l'app range ses coûts en simple précision, le jeu en double : entre deux chemins de même coût, ils peuvent prendre l'autre)
function same(lua, js, what) {
  assert.ok(!lua.error, `${what} : l'addon ne trouve pas de chemin (${lua.error})`);
  const a = lua.points, b = js.points.map(toW);
  const off = Math.max(...a.map((p) => near(b, p)), ...b.map((p) => near(a, p)));
  assert.ok(off < 10, `${what} : tracés écartés de ${off.toFixed(0)} m`);
  assert.ok(Math.abs(len(a) - len(b)) < len(b) * 0.02 + 5, `${what} : ${len(a).toFixed(0)} m en jeu, ${len(b).toFixed(0)} m dans l'app`);
}

const S = skip ? null : new NavSim();
if (S) { S.load(0); S.load(1); }

test("en jeu comme dans l'app : de La Barricade aux bûcherons écarlates (Maleterres de l'ouest)", { skip }, async () => {
  const a = [1719, -818], b = [2443.6, -1582.8];
  same(S.walk(0, a, b), await P.walkPath(0, P.worldToBlock(...a), P.worldToBlock(...b), { horde: true }), "La Barricade");
  // le joueur avance : la recherche déjà faite resservant, le nouveau chemin est le même que celui de l'app depuis là
  const c = [1900, -1000];
  same(S.walk(0, c, b), await P.walkPath(0, P.worldToBlock(...c), P.worldToBlock(...b), { horde: true }), "300 m plus loin");
});

test("calcul par tranches, comme dans le jeu : même chemin que d'un trait, main rendue souvent", { skip }, () => {
  const got = S.run(`
    local x, y, bx, by = 1719, -818, 1900, -1000
    local function calcul() BigiToolsNav.forget(0) local n = 0
      while not BigiToolsNav.prepare(0, x, y, bx, by) do n = n + 1 if n > 5000 then return "préparation sans fin" end end
      local j = BigiToolsNav.job(0, x, y, bx, by, { horde = true })
      while true do local w, why = j:step(300) n = n + 1
        if w then local l = {} for i, p in ipairs(w.pts) do l[i] = string.format("%.2f,%.2f", p[1], p[2]) end return table.concat(l, " "), n end
        if why ~= "busy" or n > 20000 then return tostring(why) .. " " .. n end
      end
    end
    local garde = debugprofilestop
    debugprofilestop = nil local a, na = calcul()
    local t = 0 debugprofilestop = function() t = t + 1 return t end local b, nb = calcul()
    debugprofilestop = garde
    return tostring(a == b) .. " " .. tostring(a:find(",") ~= nil) .. " " .. tostring(nb > na + 20) .. " | " .. a .. " | " .. b`);
  assert.match(got, /^true true true/, got);
});

test("calcul lointain abandonné en cours de route : les ascenseurs du continent restent connus", { skip }, () => {
  const got = S.run(`
    local garde, t = debugprofilestop, 0
    debugprofilestop = function() t = t + 1 return t end
    BigiToolsNav.forget(0)
    local j = BigiToolsNav.job(0, 1988, -93, -9600, 0, { horde = true })
    local M, vide = BigiToolsNav.map(0), 0
    for i = 1, 40 do j:step(300) if M._l and #M._l == 0 then vide = vide + 1 end end
    debugprofilestop = garde
    return vide .. " " .. #M:lifts()`);
  const [vide, n] = got.split(" ").map(Number);
  assert.equal(vide, 0, "liste vide visible pendant la recherche");
  assert.ok(n > 0, "ascenseurs perdus");
});

test("en jeu comme dans l'app : sortie de Fossoyeuse (ascenseur, souterrain, portail)", { skip }, async () => {
  const from = toW([31.77, 28.66]), to = toW([31.553, 28.45]);
  same(S.walk(0, from, to, { mapFrom: 1458 }), await P.walkPath(0, [31.77, 28.66], [31.553, 28.45], { from: 1458, to: null, horde: true }), "Fossoyeuse");
});

test("en jeu comme dans l'app : Kalimdor, alliance et horde", { skip }, async () => {
  for (const [a, b] of [[[-618, -4251], [-397, -4119]], [[339, -4706], [272, -4398]]]) for (const horde of [true, false]) {
    same(S.walk(1, a, b, { horde }), await P.walkPath(1, P.worldToBlock(...a), P.worldToBlock(...b), { horde }), `Durotar ${a} -> ${b} (${horde ? "horde" : "alliance"})`);
  }
});

test("fichiers de cartes de l'addon : relus par le jeu, mêmes pages que l'app (île de Zéphras, de bout en bout)", { skip: !nav(2991) && "pas de carte de Zéphras" }, async () => {
  const dir = path.join(TMP, "AddOns");
  fs.mkdirSync(dir, { recursive: true });
  const r = PACK.packMap(2991, dir);
  assert.ok(r && r.files >= 1);
  // un Lua neuf, qui lit les vrais fichiers de l'addon de cartes, avec la vraie décompression zlib (comme C_EncodingUtil)
  const Z = new NavSim();
  const { lua, to_luastring } = createRequire(import.meta.url)("fengari");
  lua.lua_pushjsfunction(Z.L, (L) => { const s = lua.lua_tostring(L, 1); lua.lua_pushstring(L, new Uint8Array(zlib.inflateSync(Buffer.from(s)))); return 1; });
  lua.lua_setglobal(Z.L, to_luastring("ZINFLATE"));
  Z.run("BigiToolsNav.inflate = function(s) return ZINFLATE(s) end BigiToolsNavData = nil");
  const toc = fs.readFileSync(path.join(r.dir, "BigiTools_Nav_Zephras.toc"), "utf8").split("\n").filter((l) => l.endsWith(".lua"));
  for (const f of toc) Z.run(fs.readFileSync(path.join(r.dir, f)), f);
  // chaque page relue = la page de l'app
  const M = nav(2991);
  for (const f of ["grid", "height", "floor", "class"]) for (const key of Object.keys(M.m.pages[f] || {})) {
    const k = Number(key) - 1, want = M.page(f, k);
    // longueur et somme des octets, comptées côté Lua (en virgule flottante : les entiers de fengari font 32 bits)
    const got = Z.run(`local s = BigiToolsNav.inflate(BigiToolsNavData[2991].pages.${f}[${k}]) local t = 0.0 for i = 1, #s do t = (t * 31 + s:byte(i)) % 1000000007 end return #s .. ":" .. string.format("%d", t)`);
    let t = 0; for (const x of want) t = (t * 31 + x) % 1000000007;
    assert.equal(got, `${want.length}:${t}`, `page ${f} ${k}`);
  }
  // et un chemin sur l'île, identique à celui de l'app
  const pts = []; for (let k = 0; k < M.K && pts.length < 2; k++) { const c = M.cluster(k); if (!c) continue; for (let u = 0; u < 16384; u += 4099) if (c.V[u] === 1) { pts.push(M.pos(k * 131072 + u)); break; } }
  assert.equal(pts.length, 2, "deux points sur l'île");
  same(Z.walk(2991, pts[0], pts[1]), await P.walkPath(2991, P.worldToBlock(...pts[0]), P.worldToBlock(...pts[1]), { horde: true }), "Zéphras");
});

test("hauteur du sol, pour la traînée de BigiUI : celle des cartes de l'app, rien hors des cartes", { skip }, () => {
  const M = nav(0), i = 131072;
  let vus = 0;
  for (const [X, Y] of [[1719, -818], [2443.6, -1582.8], [1900, -1000]]) {
    const z = Number(S.run(`return tostring(BigiToolsNav.ground(0, ${X}, ${Y}))`));
    const id = M.snap(X, Y, {})[0], k = Math.floor(id / i), u = id - k * i;
    const h = M.cluster(k).Z[u];
    if (Number.isFinite(z)) { vus++; assert.ok(Math.abs(z - h) < 6, `${X}, ${Y} : ${z} en jeu, ${h} dans l'app`); }
  }
  assert.ok(vus >= 2, "au moins deux hauteurs connues");
  assert.equal(S.run("return tostring(BigiToolsNav.ground(0, 9e5, 9e5))"), "nil");
});

test("la flèche calcule son chemin en jeu depuis la position du joueur, le suit, et dit la distance par le chemin", { skip }, async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const { addNav } = await import("./sim/nav.mjs");
  const U = addNav(new AddonUI());
  U.loadMap(0);
  // une étape quelconque : la flèche vise les bûcherons écarlates, le joueur à La Barricade
  const T = { c: 0, X: 2443.6, Y: -1582.8 };
  U.run(`SIM = { now = 1000, map = 1422 } BigiToolsDB = { chars = {} }
    function debugprofilestop() return 0 end -- hors du jeu : le calcul se fait d'un coup
    function UnitFactionGroup() return "Horde" end
    -- minicarte de 140 px, zoom 0 (466 m de large), nord en haut : retient les traits qu'on y dessine
    Minimap = CreateFrame("Frame", "Minimap") Minimap.GetZoom = function() return 0 end Minimap.GetWidth = function() return 140 end
    Minimap.IsVisible = function() return true end
    Minimap.CreateLine = function(self) local l = CreateFrame("Line", nil, self) l.SetStartPoint = function(o, _, _, x, y) o.a = { x, y } end
      l.SetEndPoint = function(o, _, _, x, y) o.b = { x, y } end return l end
    function GetCVar() return "0" end
    -- grande carte ouverte sur les Maleterres de l'ouest (carte 1422, bornes du jeu), toile de 1000 × 667
    local B = { minX = 500, maxX = 3366.67, minY = -3883.33, maxY = 416.67 }
    C_Map = { GetBestMapForUnit = function() return 1422 end,
      GetMapPosFromWorldPos = function(c, v, map) return map, { x = (B.maxY - v.y) / (B.maxY - B.minY), y = (B.maxX - v.x) / (B.maxX - B.minX) } end }
    function CreateVector2D(x, y) return { x = x, y = y } end
    local canvas = CreateFrame("Frame", "Canvas") canvas.GetWidth = function() return 1000 end canvas.GetHeight = function() return 667 end canvas.GetFrameLevel = function() return 1 end
    WorldMapFrame = CreateFrame("Frame", "WorldMapFrame") WorldMapFrame.GetCanvas = function() return canvas end
    WorldMapFrame.GetMapID = function() return 1422 end WorldMapFrame.GetCanvasScale = function() return 1 end
    BigiToolsSteps.Tick = function() return { i = 1, guide = "test", total = 1, index = 1, lines = { { text = "Va voir les bûcherons" } }, also = {}, notes = {},
      target = { c = ${T.c}, X = ${T.X}, Y = ${T.Y}, r = 8 } } end`);
  U.at({ cont: 0, X: 1719, Y: -818 });
  U.run('Fire("PLAYER_LOGIN")');
  // le suivi du joueur ne tourne pas ici : le calcul part après cent images au plus
  for (let k = 0; k < 110; k++) U.frame(0.016);
  const info = U.run("return table.concat(BigiToolsArrowNav(), ' | ')");
  assert.match(info, /chemin suivi : calculé en jeu/, info);
  assert.equal(U.run("return BigiToolsDB.guideError and BigiToolsDB.guideError.err"), null);
  const app = await P.walkPath(0, P.worldToBlock(1719, -818), P.worldToBlock(T.X, T.Y), { horde: true });
  // minicarte : un trait part de toi (centre) vers le premier virage du chemin de l'app, et rien ne déborde du disque
  U.frame(0.2);
  const lines = JSON.parse(U.run(`local o = {} for _, f in ipairs(FRAMES) do if f.kind == "Line" and f.shown and f.a then o[#o + 1] = string.format("[%.1f,%.1f,%.1f,%.1f]", f.a[1], f.a[2], f.b[1], f.b[2]) end end return "[" .. table.concat(o, ",") .. "]"`));
  assert.ok(lines.length >= 1, "chemin tracé sur la minicarte");
  assert.ok(Math.hypot(lines[0][0], lines[0][1]) < 0.5, "le tracé part de toi");
  assert.ok(lines.every(([a, b, c, d]) => Math.hypot(a, b) <= 70 && Math.hypot(c, d) <= 70), "dans la minicarte");
  // grande carte : le même chemin, parti de toi (coordonnées de la carte × taille de la toile)
  U.run("BigiToolsArrowWorldMap()");
  const ml = JSON.parse(U.run(`local o = {} for _, f in ipairs(FRAMES) do if f.kind == "Line" and f.shown and f.a and f.parent ~= Minimap then o[#o + 1] = string.format("[%.2f,%.2f,%.2f,%.2f]", f.a[1], f.a[2], f.b[1], f.b[2]) end end return "[" .. table.concat(o, ",") .. "]"`));
  assert.ok(ml.length >= 2, "chemin tracé sur la grande carte");
  const meX = ((416.67 - -818) / (416.67 + 3883.33)) * 1000, meY = -((3366.67 - 1719) / (3366.67 - 500)) * 667;
  assert.ok(Math.hypot(ml[0][0] - meX, ml[0][1] - meY) < 0.5, `le tracé de la carte part de toi (${ml[0]} / ${meX.toFixed(1)},${meY.toFixed(1)})`);
  for (let i = 1; i < ml.length; i++) assert.ok(Math.hypot(ml[i][0] - ml[i - 1][2], ml[i][1] - ml[i - 1][3]) < 0.01, "traits bout à bout");
  // OpenMap (carte assemblée) : ses images couvrent la toile au niveau 3000 ; le tracé passe au-dessus, placé par son API
  U.run(`OpenMapAPI = { IsStitched = function() return true end, ArtTopLevel = function() return 3000 end,
    CanvasFromWorldPos = function(c, x, y) return (100000 - y) / 200000, (100000 - x) / 200000 end }`);
  U.run("BigiToolsArrowWorldMap()");
  assert.ok(U.run(`for _, f in ipairs(FRAMES) do if f.kind == "Line" and f.parent and rawget(f.parent, "level") and rawget(f.parent, "level") > 3000 then return 1 end end return 0`) === 1, "tracé au-dessus des images d'OpenMap");
  const om = JSON.parse(U.run(`local o = {} for _, f in ipairs(FRAMES) do if f.kind == "Line" and f.shown and f.a and f.parent ~= Minimap then o[#o + 1] = string.format("[%.2f,%.2f]", f.a[1], f.a[2]) end end return "[" .. table.concat(o, ",") .. "]"`));
  assert.ok(Math.abs(om[0][0] - ((100000 + 818) / 200000) * 1000) < 0.5, "position donnée par OpenMap");
  U.run("OpenMapAPI = nil");
  const [tx, ty] = toW(app.points.find((q) => Math.hypot(toW(q)[0] - 1719, toW(q)[1] + 818) > 15)); // premier virage de l'app
  const want = Math.atan2(tx - 1719, -(ty + 818)), got = Math.atan2(lines[0][3] - lines[0][1], lines[0][2] - lines[0][0]);
  assert.ok(Math.abs(Math.atan2(Math.sin(want - got), Math.cos(want - got))) < 0.1, `tracé vers le premier virage (${want.toFixed(2)} / ${got.toFixed(2)})`);
  const shown = Number(/(\d+),(\d) km/.exec(U.texts())?.slice(1).join("."));
  assert.ok(Math.abs(shown * 1000 - len(app.points.map(toW))) < 100, `distance affichée ${shown} km, chemin de l'app ${len(app.points.map(toW)).toFixed(0)} m`);
});

test("au-delà de 3,2 km, par la flèche complète : chemin calculé en jeu, aucune erreur", { skip }, async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const { addNav } = await import("./sim/nav.mjs");
  const U = addNav(new AddonUI());
  U.loadMap(0);
  U.run(`SIM = { now = 1000, map = 1422, log = {}, done = {}, bag = {} } BigiToolsDB = { chars = {} }
    function debugprofilestop() return 0 end function UnitFactionGroup() return "Horde" end
    BigiToolsSteps.Tick = function() return { i = 1, guide = "test", total = 1, index = 1, lines = { { text = "Aller loin" } }, also = {}, notes = {},
      target = { c = 0, X = 2300, Y = -5300, r = 8 } } end`);
  U.at({ cont: 0, X: 1719, Y: -818 });
  U.run('Fire("PLAYER_LOGIN")');
  for (let k = 0; k < 110; k++) U.frame(0.016);
  for (let k = 0; k < 6 && !/calculé en jeu/.test(U.run("return table.concat(BigiToolsArrowNav(), ' | ')")); k++) U.frame(1.1);
  const info = U.run("return table.concat(BigiToolsArrowNav(), ' | ')");
  assert.match(info, /chemin suivi : calculé en jeu/, info);
  assert.equal(U.run("return BigiToolsDB.guideError and BigiToolsDB.guideError.err"), null);
  assert.match(U.texts(), /\d,\d km/, "distance par le chemin affichée");
});

test("fantôme : la flèche mène au corps, sans pierre de foyer, puis reprend l'étape", { skip }, async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const { addNav } = await import("./sim/nav.mjs");
  const U = addNav(new AddonUI());
  U.loadMap(0);
  U.run(`SIM = { now = 1000, map = 1422, log = {}, done = {}, bag = {} } BigiToolsDB = { chars = {} }
    function debugprofilestop() return 0 end function UnitFactionGroup() return "Horde" end
    BigiToolsSteps.Via = function() return { now = true, text = "Pierre de foyer" } end
    C_DeathInfo = { GetCorpseMapPosition = function() return {} end }
    C_Map.GetWorldPosFromMapPos = function() return 0, { GetXY = function() return 1719, -1018 end } end
    function UnitIsGhost() return SIM.mort end
    BigiToolsSteps.Tick = function() return { i = 1, guide = "test", total = 1, index = 1, lines = { { text = "Aller loin" } }, also = {}, notes = {},
      target = { c = 0, X = 2300, Y = -5300, r = 8 } } end`);
  U.at({ cont: 0, X: 1719, Y: -818 });
  U.run('Fire("PLAYER_LOGIN")');
  U.frame(1.1); U.frame(1.1);
  assert.match(U.texts(), /Pierre de foyer/);
  U.run("SIM.mort = true"); U.frame(1.1); U.frame(1.1);
  assert.match(U.texts(), /\d+ m .*Votre corps/);
  assert.doesNotMatch(U.texts(), /Pierre de foyer/);
  U.run("SIM.mort = false"); U.frame(1.1); U.frame(1.1);
  assert.match(U.texts(), /Pierre de foyer/);
  assert.doesNotMatch(U.texts(), /Votre corps/);
  assert.equal(U.run("return BigiToolsDB.guideError and BigiToolsDB.guideError.err"), null);
});

test("au-delà de 3,2 km : en jeu, même longueur de trajet que l'app (réseau des points de passage)", { skip }, async () => {
  for (const [c, a, b] of [[0, [1719, -818], [2300, -5300]], [1, [339, -4706], [-2350, -1900]]]) {
    const r = S.run(`local r, why = BigiToolsNav.far(${c}, ${a[0]}, ${a[1]}, ${b[0]}, ${b[1]}, { horde = true }) if not r then return "nil:" .. tostring(why) end return r.yards`);
    assert.equal(typeof r, "number", `pas de trajet en jeu (${r})`);
    const app = P.groundDists(c, P.worldToBlock(...a), [P.worldToBlock(...b)], { horde: true })[0].yards;
    assert.ok(Math.abs(r - app) < app * 0.02, `${Math.round(r)} m en jeu, ${Math.round(app)} m dans l'app`);
  }
});

// Orgrimmar : la banque a un toit praticable, juste au-dessus de son entrée et de ses murs.
const pas = (l) => `for _, p in ipairs({ ${l.map((p) => `{ ${p.join(",")} }`).join(",")} }) do BigiToolsNav.suis(1, p[1], p[2]) end `;
const marche = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
test("au pied d'un mur, le chemin part du sol et non du toit au-dessus", { skip }, () => {
  const but = [1676.2, -4313.2], ici = [1614.5, -4395.5];
  const etage = () => S.run("local e = BigiToolsNav.map(1).etage return e and tostring(e.z) or 'inconnu'");
  // à travers la banque : le milieu de son toit
  const parLeToit = (r) => { assert.ok(!r.error, r.error); return near(r.points, [1630, -4378]) < 9; };
  S.run("BigiToolsNav.suis(1, 0, 0, true)");
  assert.equal(etage(), "inconnu");
  assert.ok(parLeToit(S.walk(1, ici, but)), "le cas de départ n'est plus reproduit");
  // l'étage est reconnu quelques pas plus loin : le chemin parti du toit est déclaré faux, celui du sol non
  const faux = (z) => S.run(`return tostring(BigiToolsNav.faux(1, { 1614.5, -4395.5, ${z} }))`);
  assert.equal(faux(24), "false", "étage inconnu : rien à redire");
  S.run(pas(marche([1614, -4412], ici)));
  assert.ok(Number(etage()) < 13, etage());
  assert.equal(faux(24), "true");
  assert.equal(faux(10), "false");
  assert.ok(!parLeToit(S.walk(1, ici, but)), "le chemin passe par le toit");
  // descendu du toit, puis revenu au même endroit
  S.run("BigiToolsNav.suis(1, 0, 0, true)" + pas([...marche([1626, -4374], [1616, -4392]), ...marche([1615, -4394], [1612, -4408]), ...marche([1612, -4408], ici)]));
  assert.ok(Number(etage()) < 13, `après la chute : ${etage()}`);
  // téléportation et vol : étage oublié
  S.run("BigiToolsNav.suis(1, 1614.5, -4460)");
  assert.ok(etage() === "inconnu" || Number(etage()) < 60);
  S.run("BigiToolsNav.suis(1, 1614.5, -4395.5, true)");
  assert.equal(etage(), "inconnu");
});

test("du bureau de poste d'Orgrimmar au maître de vol : la rampe de la tour, sans détour", { skip }, () => {
  S.run("BigiToolsNav.suis(1, 0, 0, true)");
  const r = S.walk(1, [1642.5, -4369.3], [1676.2, -4313.2]);
  assert.ok(!r.error, r.error);
  assert.ok(len(r.points) < 250, `${len(r.points).toFixed(0)} m`);
});

test("feu follet : un mur le cache, la rue non ; sans étage connu, rien n'est caché", { skip }, () => {
  const vue = (a, b) => S.run(`return tostring(BigiToolsNav.vue(1, ${a[0]}, ${a[1]}, ${b[0]}, ${b[1]}))`);
  const ici = [1614.5, -4395.5];
  S.run("BigiToolsNav.suis(1, 0, 0, true)");
  assert.equal(vue(ici, [1665, -4352]), "true");
  S.run(pas(marche([1614, -4412], ici)));
  assert.equal(vue(ici, [1635, -4398]), "true", "le long du mur");
  assert.equal(vue(ici, [1609, -4408]), "true", "la rue");
  assert.equal(vue(ici, [1648, -4390]), "false", "passé l'angle");
  assert.equal(vue(ici, [1665, -4352]), "false", "derrière la banque");
});

test("collé au mur de l'auberge d'Orgrimmar : le chemin sort par la porte, pas à travers le mur", { skip }, () => {
  const got = S.run(`local N = BigiToolsNav local M = N.map(1) local X, Y = 1635, -4442.2
    while not N.prepare(1, X, Y, 1677, -4313) do end
    M.etage = nil
    local function va(x, y, n) local x0, y0 = X, Y for i = 1, n do X, Y = x0 + (x - x0) * i / n, y0 + (y - y0) * i / n N.suis(1, X, Y) end end
    va(X, Y, 1) va(1638.7, -4436.6, 6)
    local bas = 9999
    for _, p in ipairs(N.walk(1, X, Y, 1677, -4340, { horde = true }).pts) do bas = math.min(bas, p[1]) end
    M.etage = nil
    return bas`);
  assert.ok(got < 1630, `le chemin ne descend pas à la porte (1627) : ${got}`);
});

test("entré dans l'auberge en quittant le chemin : le mur entre les deux est reconnu", { skip }, () => {
  const got = S.run(`local N = BigiToolsNav local M = N.map(1) M.etage = nil local X, Y = 1620, -4428
    local function va(x, y, n) local x0, y0 = X, Y for i = 1, n do X, Y = x0 + (x - x0) * i / n, y0 + (y - y0) * i / n N.suis(1, X, Y) end end
    N.suis(1, X, Y)
    local w = N.walk(1, X, Y, 1677, -4340, { horde = true })
    va(1627.1, -4435.4, 6) va(1635, -4442.2, 8) va(1638.7, -4436.6, 6)
    local off, qx, qy = 9999 -- point du chemin le plus proche du joueur
    for i = 2, #w.pts do
      local ax, ay = w.pts[i - 1][1], w.pts[i - 1][2] local dx, dy = w.pts[i][1] - ax, w.pts[i][2] - ay
      local k = math.max(0, math.min(1, ((X - ax) * dx + (Y - ay) * dy) / math.max(1, dx * dx + dy * dy)))
      local d = math.sqrt((ax + k * dx - X) ^ 2 + (ay + k * dy - Y) ^ 2)
      if d < off then off, qx, qy = d, ax + k * dx, ay + k * dy end
    end
    return off .. " " .. tostring(N.vue(1, X, Y, qx, qy))`);
  const [off, vu] = got.split(" ");
  assert.ok(Number(off) < 35, `écart ${off}`);
  if (Number(off) > 8) assert.equal(vu, "false", got); else assert.fail(`trop près du chemin pour l'essai : ${got}`);
});

test("juste après un rechargement, le premier chemin part déjà du bon côté du mur", { skip }, () => {
  const got = S.run(`local N = BigiToolsNav local X, Y = 1638.7, -4436.6 local avant = debugprofilestop
    N.map(1).etage = nil N.suis(1, 1635, -4442.2) for i = 1, 6 do N.suis(1, 1635 + 3.7 * i / 6, -4442.2 + 5.6 * i / 6) end
    local M = N.map(1) local e = M.etage local x, y = M:pos(e.id)
    N.forget(1) N.garde = { p = BigiToolsKey, c = 1, x = e.x, y = e.y, z = e.z, cote = { x, y, e.z } }
    local h = 0 debugprofilestop = function() h = h + .01 return h end
    local n, attente = 0, 0
    repeat n = n + 1 if n % 12 == 0 or attente then attente = N.suis(1, X, Y) end until N.prepare(1, X, Y, 1677, -4340) or n > 1e6
    local bas = 9999
    for _, p in ipairs(N.walk(1, X, Y, 1677, -4340, { horde = true }).pts) do bas = math.min(bas, p[1]) end
    -- sans suivi du joueur, le calcul part quand même
    N.forget(1) N.garde = nil local k = 0 repeat k = k + 1 until N.prepare(1, X, Y, 1677, -4340) or k > 1e6
    debugprofilestop = avant N.map(1).etage = nil
    return k < 1e6 and bas or 'sans fin'`);
  assert.ok(got < 1630, `le chemin ne descend pas à la porte (1627) : ${got}`);
});

test("après une chute, le chemin part du sol et ne se recalcule pas sans fin", { skip }, () => {
  const got = S.run(`local N = BigiToolsNav local M = N.map(1)
    while not N.prepare(1, 1545, -4389.6, 1676.2, -4313.2) do end
    local r = 0
    for _, h in ipairs(M:snap(1545, -4389.6, { z = 16, tol = 2 })) do
      local x, y = M:pos(h) M.etage = { x = x, y = y, z = 16, id = h }
      for i = 1, 10 do N.suis(1, 1545, -4389.6, nil, nil, i == 3 and 11 or nil) end -- tombé de onze mètres : le jeu le dit
      local w = N.walk(1, 1545, -4389.6, 1676.2, -4313.2, { horde = true })
      if M.etage.z > 5 or not w or N.faux(1, w.depart) then r = r + 1 end
    end
    M.etage = nil return r`);
  assert.equal(got, 0);
});

test("sur un sol isolé du reste, le chemin part du sol relié le plus proche", { skip }, () => {
  const got = S.run(`local N = BigiToolsNav local M = N.map(0) M.etage = nil M.farOnly = nil
    while not N.prepare(0, -5125, -1000, -5075, -950) do end
    N.suis(0, -5125, -1000)
    local w, why = N.walk(0, -5125, -1000, -5075, -950, { horde = true }) M.etage = nil M.farOnly = nil
    return w and "oui" or tostring(why)`);
  assert.equal(got, "oui");
});

// La rampe de la tour d'Orgrimmar fait trois tours l'un sur l'autre. Contre le mur, la grille a des trous : le sol du tour d'avant,
// neuf mètres plus bas, passait pour une chute, et la distance remontait de 66 à 88 m. Places relevées en jeu.
test("rampe en colimaçon : un trou contre le mur ne fait pas redescendre d'un tour", { skip }, () => {
  const got = S.run(`local N, P = BigiToolsNav, { {1671,-4330},{1674,-4330},{1676,-4330},{1680,-4334},{1680,-4337},{1680,-4339},{1676,-4342},{1674,-4342},{1673,-4342},{1669,-4338},
      {1670,-4335},{1670,-4333},{1674,-4330},{1676,-4330},{1679,-4330},{1680,-4335},{1679,-4337},{1679,-4340},{1675,-4342} }
    N.walk(1, 1671, -4330, 1677, -4331) -- cartes lues
    N.suis(1, 0, 0, true) N.map(1).etage = { x = 1671, y = -4330, z = 36 }
    local X, Y, o = 1671, -4330, {}
    for i, p in ipairs(P) do
      local n = math.max(1, math.ceil(math.sqrt((p[1] - X) ^ 2 + (p[2] - Y) ^ 2) / 1.4)) local x0, y0 = X, Y
      for k = 1, n do X, Y = x0 + (p[1] - x0) * k / n, y0 + (p[2] - y0) * k / n N.suis(1, X, Y, nil, true) end
      o[i] = tostring(N.etage(1, X, Y))
    end
    N.suis(1, X, Y, nil, true, 9) -- tombé dans la cage : le tour du dessous
    o[#o + 1] = tostring(N.etage(1, X, Y))
    return table.concat(o, " ")`).split(" ").map(Number);
  const chute = got.pop();
  for (let i = 1; i < got.length; i++) assert.ok(got[i] >= got[i - 1] - 1.5, `la hauteur redescend : ${got.join(" ")}`);
  assert.ok(got.at(-1) > 46 && got.at(-1) < 53, got.join(" "));
  assert.ok(Math.abs(got.at(-1) - 9 - chute) < 3, `chute : ${chute}`);
});

// Au pied de la rampe, son premier mètre et le sol de la salle sont à portée du même pas : le trajet départage.
test("rampe en colimaçon : montée du pied jusqu'en haut, serrée ou large ; qui reste dans la salle y reste", { skip }, () => {
  const got = S.run(`local N, M = BigiToolsNav, BigiToolsNav.map(1)
    N.suis(1, 0, 0, true) M.etage = { x = 1662, y = -4345, z = 32 } M.etage.id = M:snap(1662, -4345, { z = 32, tol = 3 })[1]
    local w = N.walk(1, 1662, -4345, 1676.2, -4313.2, { horde = true })
    local o = {}
    for _, large in ipairs({ -1.5, -0.7, 0, 0.7, 1.5 }) do for _, saut in ipairs({ 0.8, 1.4, 2 }) do
      N.suis(1, 0, 0, true) M.etage = { x = 1662, y = -4345, z = 32 } M.etage.id = M:snap(1662, -4345, { z = 32, tol = 3 })[1]
      local faux, pire, ou, e = 0, 0, "", 0 -- mètres d'affilée sur le mauvais étage
      for i = 2, #w.pts do
        local p, q = w.pts[i - 1], w.pts[i]
        local l = math.max(0.1, math.sqrt((q[1] - p[1]) ^ 2 + (q[2] - p[2]) ^ 2))
        for k = 1, math.ceil(l / saut) do
          local s = math.min(1, k * saut / l)
          local X, Y = p[1] + (q[1] - p[1]) * s - (q[2] - p[2]) / l * large, p[2] + (q[2] - p[2]) * s + (q[1] - p[1]) / l * large
          N.suis(1, X, Y, nil, true)
          e = math.abs((N.etage(1, X, Y, w.pts) or 999) - (p[3] + (q[3] - p[3]) * s))
          faux = e > 5 and faux + saut or 0
          if faux > pire then pire, ou = faux, string.format("%.0f,%.0f", X, Y) end
        end
      end
      if pire > 6 or e > 5 then o[#o + 1] = large .. "/" .. saut .. " : " .. string.format("%.0f", pire) .. " m faux, en " .. ou .. ", fin " .. e end
    end end
    -- le tour de la salle, sous la rampe
    N.suis(1, 0, 0, true) M.etage = { x = 1662, y = -4345, z = 32 } M.etage.id = M:snap(1662, -4345, { z = 32, tol = 3 })[1]
    local X, Y = 1662, -4345
    for _, p in ipairs({ { 1668, -4346 }, { 1676, -4346 }, { 1684, -4343 }, { 1687, -4337 }, { 1684, -4328 } }) do
      local x0, y0 = X, Y for k = 1, 8 do X, Y = x0 + (p[1] - x0) * k / 8, y0 + (p[2] - y0) * k / 8 N.suis(1, X, Y, nil, true) N.etage(1, X, Y, w.pts) end
    end
    if math.abs(N.etage(1, X, Y) - 32) > 3 then o[#o + 1] = "salle : " .. N.etage(1, X, Y) end
    return table.concat(o, " ; ")`);
  assert.equal(got, "");
});

// Le jeu ne dit que « il tombe » : la hauteur perdue se déduit du temps, avec ou sans saut au départ.
test("chute : la durée donne la hauteur perdue ; un saut à plat ne compte pas", { skip }, () => {
  const Z = new NavSim();
  Z.run(`T, TOMBE, SUIVI, CLIC = 0, false, {}, nil
    function GetTime() return T end function IsFalling() return TOMBE end function JumpOrAscendStart() end
    function hooksecurefunc(_, f) CLIC = f end
    function UnitPosition() return 10, 10, 0, 1 end
    function CreateFrame() return { SetScript = function(_, ev, f) if ev == "OnUpdate" then PAS = f end end, RegisterEvent = function() end } end`);
  Z.run(fs.readFileSync(new URL("../../addon/BigiTools/Nav.lua", import.meta.url), "utf8"), "Nav.lua");
  const got = Z.run(`BigiToolsNav.suis = function(_, _, _, _, _, chute) SUIVI[#SUIVI + 1] = chute or 0 end
    local function images(s) for i = 1, math.floor(s * 100 + .5) do T = T + .01 PAS(nil, .01) end end
    local function tombe(s, saut) SUIVI = {} if saut then CLIC() end TOMBE = true images(s) local pendant = #SUIVI TOMBE = false images(1)
      local m, n = 0, 0 for _, h in ipairs(SUIVI) do m = math.max(m, h) if h > 0 then n = n + 1 end end return string.format("%d/%.0f/%d", pendant, m, n) end
    images(1)
    return table.concat({ tombe(0.82, true), tombe(0.79), tombe(1.5), tombe(1.5, true), tombe(0.3) }, " ")`);
  assert.equal(got, "0/0/0 0/6/1 0/22/1 0/10/1 0/0/0");
});
