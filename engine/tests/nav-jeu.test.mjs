// Le moteur de marche EN JEU (addon\BigiTools\Nav.lua et Nav3D) : mêmes chemins que l'app, étage du joueur, murs, calcul par tranches.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

await loadChars();
after(cleanup);
const P = await import("../src/pathing.js");
const { NavSim, addNav } = await import("./sim/nav.mjs");
const PACK = await import("../src/navpack.js");

const toW = ([bx, by]) => [(32 - by) * 533.33333, (32 - bx) * 533.33333];
const len = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
const near = (pts, [x, y]) => Math.min(...pts.slice(1).map(([bx, by], i) => { const [ax, ay] = pts[i], vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - k * vx, y - ay - k * vy); }));
function same(jeu, app, what) {
  assert.ok(!jeu.error, `${what} : l'addon ne trouve pas de chemin (${jeu.error})`);
  const a = jeu.points, b = app.points.map(toW), off = Math.max(...a.map((p) => near(b, p)), ...b.map((p) => near(a, p)));
  assert.ok(off < 3, `${what} : tracés écartés de ${off.toFixed(0)} m`);
}
const S = await NavSim.cree(0, 1);
const oublie = () => S.run("OUBLIE()");

test("en jeu comme dans l'app : mêmes chemins, horde et alliance", async () => {
  for (const [c, a, b] of [[0, [1719, -818], [2443.6, -1582.8]], [0, [1595, 200], [1719, -818]], [1, [-618, -4251], [-397, -4119]], [1, [339, -4706], [272, -4398]], [0, [1719, -818], [2300, -5300]]])
    for (const horde of [true, false]) { oublie(); same(S.walk(c, a, b, { horde }), await P.walkPath(c, P.worldToBlock(...a), P.worldToBlock(...b), { horde }), `${a} -> ${b} (${horde ? "horde" : "alliance"})`); }
});

test("calcul par tranches : même chemin que d'un trait, main rendue toutes les millisecondes", () => {
  oublie();
  const got = S.run(`
    local a = BigiToolsNav.walk(0, 1719, -818, 2443.6, -1582.8, { horde = true })
    local j, n, pire, b, why = BigiToolsNav.job(0, 1719, -818, 2443.6, -1582.8, { horde = true }), 0, 0
    repeat local t = HORLOGE b, why = j:step(300) pire = math.max(pire, HORLOGE - t) n = n + 1 until b or why ~= "busy" or n > 20000
    local pareil = b and #a.pts == #b.pts for i = 1, b and #b.pts or 0 do pareil = pareil and math.abs(a.pts[i][1] - b.pts[i][1]) + math.abs(a.pts[i][2] - b.pts[i][2]) < .01 end
    return tostring(pareil) .. " " .. n .. " " .. string.format("%.1f", pire)`).split(" ");
  assert.equal(got[0], "true"); assert.ok(Number(got[1]) > 10, `${got[1]} tranches`); assert.ok(Number(got[2]) < 1.5, `tranche de ${got[2]} ms`);
});

test("deux destinations calculées tour à tour, une troisième abandonnée : chacune garde son chemin", () => {
  oublie();
  const got = S.run(`local N = BigiToolsNav local o = { horde = true }
    local seul1, seul2 = N.walk(0, 1719, -818, 2443.6, -1582.8, o).yards, N.walk(0, 1719, -818, -440, -580, o).yards
    local perdu = N.job(0, 1719, -818, 2300, -5300, o) for _ = 1, 5 do perdu:step(1) end
    local j1, j2, r1, r2 = N.job(0, 1719, -818, 2443.6, -1582.8, o), N.job(0, 1719, -818, -440, -580, o)
    for _ = 1, 20000 do r1 = r1 or j1:step(1) r2 = r2 or j2:step(1) if r1 and r2 then break end end
    IMAGES(12) -- le calcul que personne ne suit rend sa mémoire ; repris, il repart
    local n, r3, why = 0 repeat r3, why = perdu:step(1) n = n + 1 until r3 or why ~= "busy" or n > 20000
    return tostring(r1 and math.abs(r1.yards - seul1) < 5) .. tostring(r2 and math.abs(r2.yards - seul2) < 5) .. tostring(r3 and r3.yards > 4000)`);
  assert.equal(got, "truetruetrue");
});

test("aucun chemin à pied : la raison est dite, rien n'est inventé", () => {
  oublie();
  assert.equal(S.walk(1, [9945, 2600], [8700, 950], { horde: false }).error, "pas de chemin à pied"); // Darnassus, Rut'theran : portail
  assert.equal(S.walk(0, [1719, -818], [90000, 90000]).error, "hors des cartes");
  assert.equal(S.run("return select(2, BigiToolsNav.walk(2991, 3295, 1914, 3199, 2061))"), "pas de cartes");
});

test("addon de cartes écrit par l'app : fichiers entiers, relus par le jeu", async () => {
  const dir = path.join(TMP, "AddOns");
  fs.mkdirSync(dir, { recursive: true });
  const r = PACK.packMap(2991, dir), Z = await NavSim.cree(), toc = fs.readFileSync(path.join(r.dir, "BigiTools_Nav_Zephras.toc"), "utf8");
  assert.match(toc, /LoadOnDemand: 1/); assert.ok(fs.existsSync(path.join(r.dir, "LICENSE")) && fs.existsSync(path.join(r.dir, "CREDITS.md")));
  for (const f of toc.split("\n").filter((l) => l.endsWith(".lua"))) Z.M.lance(fs.readFileSync(path.join(r.dir, f)), f);
  assert.equal(Z.run("return BigiToolsNav.ensure(2991)"), "true");
  same(Z.walk(2991, [3295, 1914], [3199, 2061]), await P.walkPath(2991, P.worldToBlock(3295, 1914), P.worldToBlock(3199, 2061), { horde: true }), "Zéphras");
});

test("moteur absent (jeu pas encore relancé après une mise à jour) ou cartes de l'ancien format : pas d'erreur, pas de cartes", async () => {
  const Z = await NavSim.cree();
  Z.run("BigiToolsNavData = { [0] = { cont = 0, pages = {} } }");
  assert.equal(Z.run("return tostring(BigiToolsNav.ensure(0))"), "false");
  assert.equal(Z.run("return select(2, BigiToolsNav.job(0, 1, 1, 2, 2, {}))"), "pas de cartes");
  Z.M.lance(Buffer.concat([Buffer.from("local function f(...) "), fs.readFileSync(new URL("../../addon/BigiTools/Nav.lua", import.meta.url)), Buffer.from("\nend f('BigiTools', {})")]), "Nav.lua");
  assert.equal(Z.run("local N = BigiToolsNav N.suis(0, 1, 1) return tostring(N.ensure(0)) .. tostring(N.etage(0, 1, 1)) .. tostring(N.vue(0, 1, 1, 2, 2)) .. tostring(N.sol(0, 1, 1, 1))"), "falseniltruenil");
});

test("la flèche calcule son chemin en jeu depuis la position du joueur, le suit, et dit la distance par le chemin", async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const U = addNav(new AddonUI(), S);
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
  const k = 70 / (466.67 / 2), bouts = lines.slice(0, 4).map(([, , x, y]) => near(app.points.map(toW), [1719 + y / k, -818 - x / k]));
  assert.ok(Math.max(...bouts) < 5, `tracé de la minicarte à ${Math.max(...bouts).toFixed(0)} m du chemin de l'app`);
  const shown = Number(/(\d+),(\d) km/.exec(U.texts())?.slice(1).join("."));
  assert.ok(Math.abs(shown * 1000 - len(app.points.map(toW))) < 100, `distance affichée ${shown} km, chemin de l'app ${len(app.points.map(toW)).toFixed(0)} m`);
});

test("au-delà de 3,2 km, par la flèche complète : chemin calculé en jeu, aucune erreur", async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const U = addNav(new AddonUI(), S);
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

test("fantôme : la flèche mène au corps, sans pierre de foyer, puis reprend l'étape", async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const U = addNav(new AddonUI(), S);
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

test("cible sans chemin à pied : la flèche cherche un portail ou un vol, même tout près", async () => {
  const { AddonUI } = await import("./sim/addon.mjs");
  const U = addNav(new AddonUI(), S);
  U.run(`SIM = { now = 1000, map = 1457, log = {}, done = {}, bag = {} } BigiToolsDB = { chars = {} } VIA = 0
    function debugprofilestop() return 0 end function UnitFactionGroup() return "Alliance" end
    BigiToolsSteps.Via = function(_, _, _, sans) if sans then VIA = VIA + 1 return { c = 1, X = 9945, Y = 2700, text = "Portail" } end end
    BigiToolsSteps.Tick = function() return { i = 1, guide = "test", total = 1, index = 1, lines = { { text = "Descendre" } }, also = {}, notes = {}, target = { c = 1, X = 9400, Y = 2400, r = 8 } } end`);
  S.run("BigiToolsNav.walkVrai = BigiToolsNav.walk BigiToolsNav.walk = function() return nil, BigiToolsNav.SANS end");
  try { U.at({ cont: 1, X: 9945, Y: 2600 }); U.run('Fire("PLAYER_LOGIN")'); for (let k = 0; k < 8; k++) { U.frame(1.1); if (k > 3) assert.match(U.texts(), /Portail/, `image ${k}`); } } finally { S.run("BigiToolsNav.walk = BigiToolsNav.walkVrai"); }
  assert.ok(U.run("return VIA") > 0, "itinéraire demandé sans la marche directe");
  // l'échec n'est pas gardé pour toujours : deux minutes plus tard, un chemin trouvé remplace le détour
  S.run("BigiToolsNav.walk = function() return { pts = { { 9945, 2600, 0 }, { 9400, 2400, 0 } } } end");
  try { U.run("SIM.now = SIM.now + 130"); for (let k = 0; k < 8; k++) U.frame(1.1); assert.doesNotMatch(U.texts(), /Portail/); } finally { S.run("BigiToolsNav.walk = BigiToolsNav.walkVrai"); }
});

// Étages et murs : Orgrimmar. La banque a un toit praticable juste au-dessus de son entrée, l'auberge une seule porte.
const etage = () => S.run("local e = BigiToolsNav.etage(J.c, J.x, J.y) return e and string.format('%.1f', e) or 'inconnu'");
test("au pied d'un mur, l'étage est celui du sol et non du toit au-dessus", () => {
  oublie(); S.run("VA(1614, -4412, 1) MARCHE({ { 1614.5, -4395.5 } })");
  assert.ok(Number(etage()) < 13, etage());
  const r = S.walk(1, [1614.5, -4395.5], [1676.2, -4313.2]);
  assert.ok(near(r.points, [1630, -4378]) > 9, "le chemin passe par le toit");
  const faux = (z) => S.run(`return tostring(BigiToolsNav.faux(1, { 1614.5, -4395.5, ${z} }))`);
  assert.equal(faux(24), "true"); assert.equal(faux(10), "false");
  oublie(); assert.equal(etage(), "inconnu"); assert.equal(faux(24), "false", "étage inconnu : rien à redire");
});
test("du bureau de poste d'Orgrimmar au maître de vol : la rampe de la tour, sans détour", () => {
  oublie(); const r = S.walk(1, [1642.5, -4369.3], [1676.2, -4313.2]);
  assert.ok(!r.error, r.error); assert.ok(len(r.points) < 260, `${len(r.points).toFixed(0)} m`);
});
test("rampe en colimaçon : l'étage suit la montée du pied jusqu'en haut", () => {
  oublie();
  const got = S.run(`local N = BigiToolsNav VA(1642.5, -4369.3, 1) MARCHE({ { 1642.5, -4366 }, { 1642.5, -4369.3 } })
    local w, faux, n, fin = N.walk(1, J.x, J.y, 1676.2, -4313.2, { horde = true }), 0, 0
    J.dedans = false
    for i = 2, #w.pts do local p, q = w.pts[i - 1], w.pts[i] local l = math.sqrt((q[1] - p[1]) ^ 2 + (q[2] - p[2]) ^ 2)
      for k = 1, math.ceil(l / 1.4) do local s = math.min(1, k * 1.4 / l) J.x, J.y = p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s IMAGES(.2) n = n + 1
        fin = math.abs((N.etage(1, J.x, J.y, w.pts) or 999) - (p[3] + (q[3] - p[3]) * s)) if fin > 5 then faux = faux + 1 end end end
    return n .. " " .. faux .. " " .. string.format("%.1f", fin)`).split(" ").map(Number);
  assert.ok(got[1] <= got[0] * .1, `${got[1]} relevés faux sur ${got[0]}`); assert.ok(got[2] < 3, `en haut, écart de ${got[2]} m`);
});
test("feu follet : un mur le cache, la rue non ; sans étage connu, rien n'est caché", () => {
  const vue = (b) => S.run(`return tostring(BigiToolsNav.vue(1, 1614.5, -4395.5, ${b[0]}, ${b[1]}))`);
  oublie(); assert.equal(vue([1665, -4352]), "true");
  S.run("VA(1614, -4425, 1) MARCHE({ { 1614, -4412 }, { 1614.5, -4395.5 } })");
  assert.equal(vue([1609, -4408]), "true", "la rue"); assert.equal(vue([1665, -4352]), "false", "derrière la banque");
});
test("feu follet : un bâtiment entre la caméra et lui, pas la rue", () => {
  oublie(); S.run("VA(1614, -4425, 1) MARCHE({ { 1614, -4412 }, { 1614.5, -4395.5 } })");
  const z = (X, Y) => S.run(`return BigiToolsNav.sol(1, ${X}, ${Y}, BigiToolsNav.etage(1, 1614.5, -4395.5)) or "nil"`);
  const mur = (a, b) => S.run(`return tostring((BigiToolsNav.batiment(1, ${a}, ${z(...a)}, ${b}, ${z(...b)})))`);
  assert.notEqual(mur([1614.5, -4395.5], [1665, -4352]), "nil", "la banque");
  assert.equal(mur([1614.5, -4395.5], [1609, -4408]), "nil", "la rue");
  assert.equal(mur([9e5, 9e5], [1609, -4408]), "nil", "hors des cartes");
});
test("feu follet : deux arbres séparés par du sol libre ne font pas un bâtiment, une maison si", () => {
  const mur = (c, a, b) => { oublie(); S.run(`VA(${b}, ${c})`); const z = (p) => S.run(`return BigiToolsNav.sol(${c}, ${p}, BigiToolsNav.etage(${c}, ${b})) or "nil"`);
    return S.run(`return tostring((BigiToolsNav.batiment(${c}, ${a}, ${z(a)}, ${b}, ${z(b)})))`); };
  assert.equal(mur(0, [-9764, 453], [-9724, 456]), "nil", "bois d'Elwynn");
  assert.notEqual(mur(0, [-9464, 40], [-9464, -10]), "nil", "auberge de Comté-de-l'Or");
  assert.notEqual(mur(1, [1446.2, -4353.9], [1471.9, -4343.6]), "nil", "rocher de trois mètres et demi à Orgrimmar : le parcours au mètre le manquait");
});
test("dans l'auberge d'Orgrimmar : le chemin sort par la porte, pas à travers le mur ; un rechargement n'y change rien", () => {
  oublie(); S.run("VA(1620, -4428, 1) MARCHE({ { 1627.1, -4435.4 }, { 1635, -4442.2 }, { 1638.7, -4436.6 } })");
  const bas = (z) => Math.min(...z.walk(1, [1638.7, -4436.6], [1677, -4340]).points.map((p) => p[0]));
  assert.ok(bas(S) < 1630, `le chemin ne descend pas à la porte : ${bas(S)}`);
  const z = etage(); S.run('EVT("PLAYER_LOGOUT") OUBLIE() EVT("PLAYER_LOGIN") VA(1638.7, -4436.6)');
  assert.ok(Math.abs(Number(etage()) - Number(z)) < 1, `${z} avant, ${etage()} après`);
});
test("hauteur du sol, pour le feu follet : l'étage demandé, rien hors des cartes", () => {
  oublie(); S.run("VA(1614.5, -4395.5, 1)");
  const sol = (z) => Number(S.run(`return BigiToolsNav.sol(1, 1626, -4376, ${z}) or "nil"`));
  assert.ok(sol(40) - sol(5) > 5, `toit ${sol(40)}, sol ${sol(5)}`);
  assert.equal(S.run("return tostring(BigiToolsNav.sol(1, 9e5, 9e5, 0))"), "nil"); assert.equal(S.run("return tostring(BigiToolsNav.ground(0, 9e5, 9e5))"), "nil");
});
// Relevé en jeu le 27/12 : la pierre de foyer ramène à l'auberge de Fossoyeuse, et la flèche partait du canal, un étage plus bas.
test("arrivée à l'auberge de Fossoyeuse : l'étage de la salle annoncée par le jeu", () => {
  const la = (x, y, salle) => { oublie(); S.run(`SALLE = "${salle}" VA(${x}, ${y}, 0) VA(${x}, ${y}, 0)`); return Number(S.run(`return BigiToolsNav.etage(0, ${x}, ${y}) or "nil"`)); };
  assert.ok(Math.abs(la(1644, 226, "Quartier des marchands") + 43) < 1.5); assert.ok(Math.abs(la(1644, 226, "Canaux") + 56.8) < 1.5); assert.ok(Math.abs(la(1644, 226, "Canals") + 56.8) < 1.5, "jeu en anglais");
  // la pierre ramène depuis Tirisfal, sans changer de continent : c'est une arrivée aussi
  const saut = (salle) => { oublie(); S.run(`SALLE = "" VA(1900, 235, 0) MARCHE({ { 1960, 235 } }) SALLE = "${salle}" VA(1644, 226, 0) VA(1644, 226, 0)`); return Number(S.run('return BigiToolsNav.etage(0, 1644, 226) or "nil"')); };
  assert.ok(Math.abs(saut("Quartier des marchands") + 43) < 1.5, "pierre de foyer"); assert.ok(Math.abs(saut("Canaux") + 56.8) < 1.5, "pierre de foyer, canaux");
  S.run("SALLE = nil");
});
// Relevé en jeu le 27/12 : connecté contre un mur, la carte n'a là que le plancher 24 m au-dessus de la rue.
test("connexion contre un mur : l'étage n'est pas dit sûr, et la rue est retrouvée au premier pas", () => {
  oublie(); S.run("VA(1656.1, -4293.2, 1) IMAGES(.6)");
  S.run('EVT("PLAYER_LOGOUT")'); assert.equal(S.run("return tostring(BigiToolsDB.navEtage)"), "nil", "un étage douteux n'est pas gardé pour la session suivante");
  S.run("MARCHE({ { 1656.8, -4294 }, { 1658, -4295 } })");
  assert.ok(Math.abs(Number(S.run("return BigiToolsNav.etage(1, J.x, J.y)")) - 3) < 1.5);
  assert.equal(S.run("return tostring(BigiToolsNav.faux(1, { 1656.1, -4293.2, 27 }))"), "true", "le chemin parti du plancher se recalcule");
});

test("rampe au-dessus du joueur : la flèche en fait le tour, elle ne vise pas son bord à travers la marche", () => {
  // tour des vols d'Orgrimmar : la rampe passe à 2,4 m au-dessus du sol, à quelques pas
  oublie();
  S.M.lance(Buffer.concat([Buffer.from("local function f(...) "), fs.readFileSync(new URL("../../addon/BigiTools/Steps.lua", import.meta.url)), Buffer.from("\nend f('BigiTools', NS)")]), "Steps.lua");
  const got = S.run(`VA(1610, -4382, 1) MARCHE(BigiToolsNav.walk(1, 1610, -4382, 1669.1, -4324.1, { horde = true, z = 32.5 }).pts)
    local N, x, y = BigiToolsNav, 1669.1, -4324.1
    local w = N.walk(1, x, y, 1676.25, -4313.45, { horde = true })
    local ax, ay = BigiToolsSteps.Aim({ c = 1, X = x, Y = y, z = N.etage(1, x, y, w.pts), vue = function(X, Y, Z) return N.vue(1, x, y, X, Y, Z) end }, { c = 1, X = 1676.25, Y = -4313.45 }, BigiToolsSteps.Route(w.pts))
    -- plus près de la rampe : le tracé remis à BigiUI commence à la hauteur du joueur, et la relire ne change pas d'étage
    MARCHE({ { 1669, -4327.8 } })
    local rt, p = BigiToolsSteps.Route(w.pts), { c = 1, X = J.x, Y = J.y, z = N.etage(1, J.x, J.y, w.pts), vue = function(X, Y, Z) return N.vue(1, J.x, J.y, X, Y, Z) end }
    BigiToolsSteps.Aim(p, { c = 1, X = 1676.25, Y = -4313.45 }, rt)
    local z0 = BigiToolsSteps.Trail(p, { c = 1, X = 1676.25, Y = -4313.45 }, rt)[1][3]
    for _ = 1, 5 do N.etage(1, J.x, J.y, BigiToolsSteps.Trail(p, { c = 1, X = 1676.25, Y = -4313.45 }, rt)) end
    return string.format("%.1f %.1f %.1f %.1f %.1f", N.etage(1, x, y), ax, ay, z0, N.etage(1, J.x, J.y))`).split(" ").map(Number);
  assert.ok(Math.abs(got[0] - 32.5) < 0.5, `étage ${got[0]}`);
  assert.ok(got[1] < 1667 && got[2] < -4329, `la flèche vise ${got[1]}, ${got[2]}`);
  assert.ok(Math.abs(got[3] - 32.5) < 0.5 && Math.abs(got[4] - 32.5) < 0.5, `tracé à ${got[3]}, étage ${got[4]}`);
});

test("connexion contre une rampe : un chemin parti du haut de la tour est refait, même si le bas hésite entre deux sols", () => {
  oublie();
  const got = S.run(`SALLE = '' J.dedans = true BigiToolsNav.garde = { p = BigiToolsKey, c = 1, x = 1669, y = -4327.8, z = 34.74 }
    VA(1669, -4327.8, 1) IMAGES(1) local r = tostring(BigiToolsNav.etage(1, J.x, J.y)) .. ' ' .. tostring(BigiToolsNav.faux(1, { 1669, -4327.8, 61.4 })) .. ' ' .. tostring(BigiToolsNav.faux(1, { 1669, -4327.8, 32.5 }))
    J.dedans = nil return r`);
  assert.match(got, /^34\.7\d* true false$/);
});

test("rechargement contre une rampe : l'étage suivi en marchant est gardé même s'il hésite, une supposition ne l'est pas", () => {
  oublie();
  const got = S.run(`SALLE = '' VA(1610, -4382, 1) MARCHE(BigiToolsNav.walk(1, 1610, -4382, 1669, -4327.8, { horde = true, z = 32.5 }).pts)
    BigiToolsDB = {} EVT('PLAYER_LOGOUT') local a = BigiToolsDB.navEtage
    J.vol = true IMAGES(.3) J.vol = nil EVT('PLAYER_LOGIN') VA(1669, -4327.8, 1) IMAGES(1) local b = BigiToolsNav.etage(1, J.x, J.y)
    return string.format('%.1f %.1f', a and a.z or -1, b or -1)`).split(" ").map(Number);
  assert.ok(got[0] < 36 && got[0] > 32 && got[1] < 36 && got[1] > 32, got.join(" "));
});

test("étage gardé d'une session à l'autre : les premiers pas ne le perdent pas", () => {
  oublie();
  const got = S.run(`local rates = {} local N = BigiToolsNav
    for _, dir in ipairs{ { 1, 0 }, { .7, -.7 }, { -.7, -.7 }, { -1, 0 } } do
      OUBLIE() SALLE = '' J.dedans = true N.garde = { p = BigiToolsKey, c = 1, x = 1669, y = -4327.8, z = 32.5 } VA(1669, -4327.8, 1) IMAGES(1)
      for i = 1, 8 do MARCHE({ { 1669 + dir[1] * i, -4327.8 + dir[2] * i } }) local z = N.etage(1, J.x, J.y) or 0 if z > 37 or z < 30 then rates[#rates + 1] = string.format('%.1f', z) end end
    end
    J.dedans = nil return table.concat(rates, ' ')`);
  assert.equal(got, "");
});

// Relevé en jeu le 27/12 à l'auberge de Brill : la flèche visait à travers la rambarde du comptoir, puis tout droit à travers les murs près du but.
test("la flèche ne vise pas à travers un obstacle, même frôlé, même à quelques mètres du but", () => {
  const got = S.run(`local M3, N, mur, pas = NS.Nav3DBackend, BigiToolsNav, 0, 0
    for _, q in ipairs{ { 1, 1620, -4428, 1638.7, -4436.6 }, { 1, 1638.7, -4436.6, 1677, -4340 }, { 1, 1610, -4382, 1669, -4327.8 }, { 1, -797.7, -4939, -813.9, -4920.3 }, { 1, -7163.4, -3724.5, -7167.6, -3743.3 } } do
      local c, bx, by = q[1], q[4], q[5]
      local w = N.walk(c, q[2], q[3], bx, by, { horde = true }) local rt = BigiToolsSteps.Route(w.pts)
      for k = 2, #w.pts do local a, b = w.pts[k - 1], w.pts[k] local L = math.sqrt((b[1] - a[1]) ^ 2 + (b[2] - a[2]) ^ 2)
        for m = 0, L, 1.5 do local f = m / math.max(L, .01) local x, y, z = a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f z = N.sol(c, x, y, z) or z
          if (x - bx) ^ 2 + (y - by) ^ 2 > 25 then
            local X, Y = BigiToolsSteps.Aim({ c = c, X = x, Y = y, z = z, vue = function(vx, vy, vz) return M3.SightClear(c, x, y, z, vx, vy, vz, nil, true, .6) ~= false end }, { c = c, X = bx, Y = by }, rt)
            local u = math.min(1, 10 / math.max(math.sqrt((X - x) ^ 2 + (Y - y) ^ 2), .01)) pas = pas + 1
            if M3.Sight(c, x, y, z, x + (X - x) * u, y + (Y - y) * u, nil, nil, true) == false then mur = mur + 1 end end end end end
    return mur .. " " .. pas`).split(" ").map(Number);
  assert.ok(got[1] > 80 && got[0] / got[1] < 0.05, `${got[0]} visées à travers un mur sur ${got[1]}`);
});

// Relevé en jeu le 27/12, de Brill au haut de la tour des zeppelins : 58 000 cases et 25 secondes, la première hauteur visée étant un toit sans accès.
test("un toit sans accès est écarté par l'arrivée, sans explorer le pays", () => {
  oublie();
  const [yards, n] = S.run(`local j = BigiToolsNav.job(0, 2221.7, 271, 2064, 288.6, { horde = true }) local w = j:step() return w.yards .. " " .. j.n`).split(" ").map(Number);
  assert.ok(yards > 270 && yards < 300, `${yards} m`);
  assert.ok(n < 6000, `${n} cases explorées`);
});

test("aucun aller-retour inutile vers un point de passage", () => {
  const got = S.run(`local out = {}
    for _, q in ipairs{ { 0, 212, 176, 902.2, -1517 }, { 0, -5528.9, -660.9, -4876.7, -964.4 }, { 1, 10671.9, 1945.4, 10081.2, 2259.5 } } do
      local p = BigiToolsNav.walk(q[1], q[2], q[3], q[4], q[5], { horde = true }).pts
      for i = 2, #p - 1 do local a, b, c = p[i - 1], p[i], p[i + 1]
        if math.sqrt((a[1] - c[1]) ^ 2 + (a[2] - c[2]) ^ 2) < 1 and math.sqrt((a[1] - b[1]) ^ 2 + (a[2] - b[2]) ^ 2) > 3 and not b.monte then out[#out + 1] = string.format("%.0f,%.0f", b[1], b[2]) end end end
    return table.concat(out, " ")`);
  assert.equal(got, "");
});

// Relevé en jeu le 27/12 au pied de la tour des zeppelins : le terrain enterré sous le plancher passait pour l'étage du joueur, et la flèche disait « Sur place ».
test("le terrain enterré sous un bâtiment n'est jamais l'étage du joueur", () => {
  const got = S.run(`local l = {} for _, dedans in ipairs{ false, true } do for _, q in ipairs{ { 2073.4, 283.2 }, { 2071.4, 279.5 }, { 2064, 280 } } do
      OUBLIE() J.dedans = dedans VA(q[1], q[2], 0) IMAGES(30) local z = BigiToolsNav.etage(0, q[1], q[2]) or 0
      local w = BigiToolsNav.walk(0, q[1], q[2], 2064, 288.6, { horde = true }) if z < 59 or not w or w.yards < 100 then l[#l + 1] = string.format("%.0f,%.0f : étage %.1f, %.0f m", q[1], q[2], z, w and w.yards or 0) end end end
    J.dedans = nil return table.concat(l, " | ")`);
  assert.equal(got, "");
});

// Relevé en jeu le 27/12 dans l'escalier de la même tour : contre la rambarde, la carte ne connaît que le sol du dessous, et l'étage retombait au rez-de-chaussée.
test("un escalier monté contre sa rambarde : l'étage suit le chemin jusqu'en haut", () => {
  const got = S.run(`local N, l = BigiToolsNav, {} OUBLIE() J.dedans = true VA(2071.4, 279.5, 0) IMAGES(30)
    local pts = N.walk(0, 2071.4, 279.5, 2064, 288.6, { horde = true }).pts
    for _, q in ipairs{ { 2064.5, 276 }, { 2063, 262 }, { 2060.5, 257 } } do local X, Y = J.x, J.y local L = math.sqrt((q[1] - X) ^ 2 + (q[2] - Y) ^ 2)
      for d = 1.4, L, 1.4 do MARCHE({ { X + (q[1] - X) * d / L, Y + (q[2] - Y) * d / L } }) local z = N.etage(0, J.x, J.y, pts) or 0
        if J.y < 263 and z < 67 then l[#l + 1] = string.format("%.0f,%.0f : %.1f", J.x, J.y, z) end end
      if q[1] == 2063 then pts = N.walk(0, J.x, J.y, 2064, 288.6, { horde = true }).pts end end -- route recalculée au milieu de l'escalier
    J.dedans = nil return table.concat(l, " | ")`);
  assert.equal(got, "");
});

test("calculs abandonnés, même oubliés du ramasse-miettes : leurs cartes sont rendues", () => {
  const got = S.run(`OUBLIE() VA(1719, -818, 0)
    for i = 0, 39 do local a, b = 1500 - (i % 25) * 40, -600 + (i % 7) * 150 local j = BigiToolsNav.job(0, a, b, a - 700, b + 500, { horde = true })
      if j then for _ = 1, 15 + i * 2 do local w, why = j:step(1) if w or why ~= "busy" then break end end end j = nil collectgarbage() IMAGES(1) end
    IMAGES(15) local n = 0 for _, t in pairs(NS.Nav3DTileStore.State(0).tiles) do if t and t.pin > 0 then n = n + 1 end end return n`);
  assert.equal(got, "0");
});

test("en combat, l'étage n'est plus suivi : une pente n'est pas prise pour un mur", () => {
  const got = S.run(`local faux, n = 0, 0
    for _, t in ipairs{ { 300, -4700, -100, -4000 }, { -4400, 200, -4000, 1200 }, { 6700, -600, 7400, -900 } } do
      local pts = BigiToolsNav.walk(1, t[1], t[2], t[3], t[4], { horde = true }).pts OUBLIE() VA(pts[1][1], pts[1][2], 1) IMAGES(2) COMBAT = true
      for i = 2, #pts - 1 do local p, q = pts[i], pts[i + 1] J.x, J.y = p[1], p[2] IMAGES(.3)
        if math.sqrt((p[1] - pts[1][1]) ^ 2 + (p[2] - pts[1][2]) ^ 2) > 6 and NS.Nav3DBackend.SightClear(1, p[1], p[2], p[3], q[1], q[2], q[3], nil, true, .6) then n = n + 1
          if not BigiToolsNav.vue(1, p[1], p[2], q[1], q[2], q[3], true) then faux = faux + 1 end end end
      COMBAT = false IMAGES(.3) end return faux .. " " .. (n > 30 and "assez" or n)`);
  assert.equal(got, "0 assez");
});
