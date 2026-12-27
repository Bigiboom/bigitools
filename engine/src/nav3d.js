// Chemins à pied de l'app : le moteur de l'addon lui-même (addon\BigiTools\Nav3D, repris de Polestar, GPL-3.0-or-later), exécuté dans un
// Lua en WebAssembly (wasmoon, MIT). Un seul moteur et les mêmes cartes en jeu et dans l'app : la flèche et la carte ne peuvent pas se contredire.
// Repères : cartes en UnitPosition (X vers le nord, Y vers l'ouest, yards) ; l'app en blocs du continent (x vers l'est, y vers le sud).
import fs from "node:fs";
import zlib from "node:zlib";
import { LuaFactory } from "wasmoon";

const DATA = new URL("../data/nav3d/", import.meta.url), MOTEUR = new URL("../../addon/BigiTools/Nav3D/", import.meta.url);
export const FICHIERS = ["Costs", "Doorways", "Scratch", "TileStore", "Spatial", "Raycast", "Funnel", "LocalAStar", "MacroGraph", "Backend3D"];
const BLOC = 1600 / 3, PROCHE = 2500;
export const versMonde = ([bx, by]) => [(32 - by) * BLOC, (32 - bx) * BLOC];
export const versBloc = (X, Y) => [32 - Y / BLOC, 32 - X / BLOC];
export const LISTE = JSON.parse(fs.readFileSync(new URL("liste.json", DATA), "utf8"));
export const fichiersDe = (cont) => (LISTE.fichiers[cont] || []).map((f) => new URL(f, DATA));

const PRELUDE = `
C_EncodingUtil = { DecompressString = function(s) return JSDZ(s) end }
Enum = { CompressionMethod = { Zlib = 1, Deflate = 0 } }
function wipe(t) for k in pairs(t) do t[k] = nil end return t end
unpack = table.unpack
function math.ldexp(m, e) return m * 2.0 ^ e end
math.atan2 = math.atan
NS = { Path = { jobBudget = 1000000, tileCacheKB = 6144 }, doorWalk = function() end }`;
const APPELS = `
local M = NS.Nav3DBackend
local function rends(r)
  local t = {}
  for i = 1, #r do local a = r[i] t[i] = string.format("%.2f,%.2f,%.2f", a.x, a.y, a.z or 0) end
  return table.concat(t, ";")
end
function CHEMIN(c, ax, ay, az, bx, by, bz, camp)
  local why
  for _, large in ipairs({ false, true }) do
    local r
    r, why = M.FindSync(c, { x = ax, y = ay, z = az }, { x = bx, y = by, z = bz }, { profile = camp, maxExp = large and 400000 or nil })
    if type(r) == "table" and #r > 0 then return rends(r) end
    if why ~= "budget" then break end
  end
  return "!" .. tostring(why)
end
-- hauteurs des sols à une place, carte chargée au besoin
local function etages(c, x, y)
  local S, t = NS.Nav3DTileStore, {}
  local st = S.State(c)
  if not st then return t, 0 end
  S.GetTile(st, S.WorldToTile(st, x, y))
  return t, M.SurfacesAt(c, x, y, t) or 0
end
-- distances à pied d'un point vers plusieurs : yards de chacun, « - » quand il est hors d'atteinte. rebours : de chacun vers ce point
function LOIN(c, ax, ay, liste, camp, exact, rebours)
  rebours = rebours == "oui"
  NS.Path.exactMany = exact == "oui"
  local cibles, out = {}, {}
  for x, y in liste:gmatch("([^,;]+),([^,;]+)") do cibles[#cibles + 1] = { x = tonumber(x), y = tonumber(y) } end
  local depart, cost, yards, _ = { x = ax, y = ay }
  cost, _, _, yards = M.FindManySync(c, depart, cibles, { profile = camp }, rebours)
  local function rien() for i = 1, #cibles do if cost and cost[i] then return false end end return true end
  -- Rien d'atteint : le départ a peut-être été accroché au mauvais étage, lui aussi.
  if rien() then
    local t, n = etages(c, ax, ay)
    if n > 1 then for k = 1, n do
      depart = { x = ax, y = ay, z = t[k] }
      cost, _, _, yards = M.FindManySync(c, depart, cibles, { profile = camp }, rebours)
      if not rien() then break end
    end end
  end
  -- Sans hauteur donnée, le moteur accroche la cible à un seul sol : sous une auberge ou dans une tour, ce peut être le mauvais, coupé du
  -- reste. Les cibles manquées sont reprises à chacun de leurs étages.
  local reprises, qui = {}, {}
  for i, p in ipairs(cibles) do if not (cost and cost[i]) then
    local t, n = etages(c, p.x, p.y)
    if n > 1 then for k = 1, n do reprises[#reprises + 1], qui[#qui + 1] = { x = p.x, y = p.y, z = t[k] }, i end end
  end end
  if cost and #reprises > 0 then
    local c2, _, _, y2 = M.FindManySync(c, depart, reprises, { profile = camp }, rebours)
    yards = yards or {}
    for k, i in ipairs(qui) do if c2 and c2[k] and (not cost[i] or c2[k] < cost[i]) then cost[i], yards[i] = c2[k], y2 and y2[k] or c2[k] end end
  end
  for i = 1, #cibles do out[i] = cost and cost[i] and tostring(yards and yards[i] or cost[i]) or "-" end
  return table.concat(out, ";")
end
function PRETE(c) local D = BigiToolsNavData and BigiToolsNavData[c] return D and M.ValidateMap(c, D) and M.State(c) and "oui" or "non" end
function SOLS(c, x, y) local s, t, n = {}, etages(c, x, y) for i = 1, n do s[i] = string.format("%.2f", t[i]) end return table.concat(s, ";") end`;

const usine = new LuaFactory();
export async function neuf() { // exporté pour les tests (tests/sim/nav.mjs)
  const e = await usine.createEngine({ openStandardLibs: true, injectObjects: false });
  const W = e.global.lua, m = W.module, L = e.global.address, place = m._malloc(8);
  const octets = (S, i) => { const p = m._lua_tolstring(S, i, place), n = m.HEAPU32[place >> 2]; return Buffer.from(m.HEAPU8.slice(p, p + n)); };
  const pousse = (S, b) => { const p = m._malloc(b.length + 1); m.HEAPU8.set(b, p); m._lua_pushlstring(S, p, b.length); m._free(p); };
  W.lua_pushcclosure(L, m.addFunction((S) => { try { pousse(S, zlib.inflateSync(octets(S, 1))); return 1; } catch { return 0; } }, "ii"), 0);
  W.lua_setglobal(L, "JSDZ");
  const erreur = () => { const t = octets(L, -1).toString("latin1"); W.lua_settop(L, 0); return new Error(`marche : ${t.slice(0, 300)}`); };
  const lance = (b, nom) => {
    const p = m._malloc(b.length + 1), t = Buffer.from(`=${nom}\0`), q = m._malloc(t.length);
    m.HEAPU8.set(b, p); m.HEAPU8.set(t, q);
    const r = m._luaL_loadbufferx(L, p, b.length, q, 0) || m._lua_pcallk(L, 0, 0, 0, 0, null);
    m._free(p); m._free(q);
    if (r) throw erreur();
  };
  const appelle = (nom, ...args) => {
    W.lua_getglobal(L, nom);
    for (const a of args) if (a === null || a === undefined) W.lua_pushnil(L); else if (typeof a === "number") W.lua_pushnumber(L, a); else pousse(L, Buffer.from(a));
    if (m._lua_pcallk(L, args.length, 1, 0, 0, null)) throw erreur();
    const s = octets(L, -1).toString("latin1");
    W.lua_settop(L, 0);
    return s;
  };
  lance(Buffer.from(PRELUDE), "prélude");
  for (const f of FICHIERS) lance(Buffer.concat([Buffer.from("local function f(...) "), fs.readFileSync(new URL(`${f}.lua`, MOTEUR)), Buffer.from("\nend f('BigiTools', NS)")]), f);
  lance(Buffer.from(APPELS), "appels");
  return { lance, appelle };
}
// Un moteur neuf par vie : la mémoire WebAssembly ne rétrécit jamais, elle est rendue avec lui. Le suivant est prêt d'avance (les
// demandes de l'itinéraire sont synchrones).
let actif = null, suivant = await neuf(), usage = 0;
const cartes = new Map(); // continent -> cartes lisibles
function moteur() {
  usage = Date.now();
  if (!actif) { actif = suivant; suivant = null; }
  return actif;
}
export function pret(cont) {
  if (cartes.has(cont)) return cartes.get(cont);
  const l = fichiersDe(cont);
  if (!l.length) return false;
  let ok = false;
  try { const M = moteur(); for (const f of l) M.lance(fs.readFileSync(f), f.pathname.split("/").pop()); ok = M.appelle("PRETE", cont) === "oui"; } catch { /* carte absente ou abîmée : pas de chemin sur ce continent */ }
  cartes.set(cont, ok);
  return ok;
}
const camp = (horde) => (horde === true ? "Horde" : horde === false ? "Alliance" : null);
// chemin d'un point à l'autre (blocs) : { points, hauteurs, meters } ; { points: null, pourquoi } sans chemin à pied ; null hors des cartes
export function chemin(cont, from, to, { horde = null, z = null } = {}) {
  if (!pret(cont)) return null;
  const A = versMonde(from), B = versMonde(to), s = moteur().appelle("CHEMIN", cont, A[0], A[1], null, B[0], B[1], z, camp(horde));
  if (s[0] === "!") { const pourquoi = s.slice(1); return /offmesh|outside|nodata/.test(pourquoi) ? null : { points: null, pourquoi }; }
  const P = s.split(";").map((p) => p.split(",").map(Number)), f = P.at(-1);
  P[0][0] = A[0]; P[0][1] = A[1];
  if (P.length < 2 || Math.hypot(f[0] - B[0], f[1] - B[1]) > 1) P.push([B[0], B[1], f[2]]); else { f[0] = B[0]; f[1] = B[1]; }
  let m = 0;
  for (let i = 1; i < P.length; i++) m += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  return { points: P.map((p) => versBloc(p[0], p[1])), hauteurs: P.map((p) => p[2]), meters: Math.round(m) };
}
// distances à pied (yards, Infinity hors d'atteinte) d'un point vers plusieurs, sans tracer les chemins ; null sans cartes.
// rebours : de chacun vers ce point. Une falaise se descend et ne se remonte pas : les deux sens diffèrent parfois du simple au quadruple.
export function distances(cont, from, points, { horde = null, rebours = false } = {}) {
  if (!pret(cont)) return null;
  if (!points.length) return [];
  const A = versMonde(from), droit = points.map((p) => Math.hypot(p[0] - from[0], p[1] - from[1]) * BLOC), r = [];
  // Au-delà de six cibles, le moteur vise le portail le plus proche à vol d'oiseau : sans gravité au loin, faux du simple au triple de près
  // (il traverse les falaises). Les cibles proches passent donc par le calcul exact, plus lent.
  for (const exact of [true, false]) {
    const ids = droit.map((d, i) => i).filter((i) => (droit[i] < PROCHE) === exact);
    if (!ids.length) continue;
    const l = ids.map((i) => versMonde(points[i]).map((v) => v.toFixed(2)).join(",")).join(";");
    moteur().appelle("LOIN", cont, A[0], A[1], l, camp(horde), exact ? "oui" : "non", rebours ? "oui" : "non").split(";").forEach((v, k) => { r[ids[k]] = v === "-" ? Infinity : Number(v); });
  }
  // Même exact, le calcul groupé peut manquer un raccourci, ou partir du mauvais étage d'une tour : le vrai tracé tranche les cas douteux.
  const vrai = (i) => { const t = rebours ? chemin(cont, points[i], from, { horde }) : chemin(cont, from, points[i], { horde }); if (t?.points) r[i] = t.meters; return !!t?.points; };
  if (r.every((v) => v === Infinity)) {
    const pres = droit.map((d, i) => i).sort((a, b) => droit[a] - droit[b]);
    if (droit[pres[0]] < 1500 && vrai(pres[0])) for (const i of pres.slice(1)) vrai(i);
  } else {
    let essais = 3; // une cible vraiment hors d'atteinte coûte une recherche entière
    r.forEach((v, i) => { if (v === Infinity ? droit[i] < 600 && essais-- > 0 : droit[i] < 1000 && v > 60 && v > 1.8 * droit[i]) vrai(i); });
  }
  return r;
}
// hauteurs des sols à une place du monde
export const sols = (cont, X, Y) => (pret(cont) ? moteur().appelle("SOLS", cont, X, Y).split(";").filter(Boolean).map(Number) : []);
export const derniere = () => (actif ? usage : 0); // date du dernier calcul (0 : mémoire déjà rendue)
let rendu = null;
export function rends() {
  if (!actif || rendu) return rendu;
  return (rendu = neuf().then((n) => { suivant = n; actif = null; usage = 0; cartes.clear(); }).catch(() => { /* moteur neuf impossible : l'actuel reste, nouvel essai plus tard */ }).finally(() => { rendu = null; }));
}
