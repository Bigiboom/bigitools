// Fait tourner le VRAI moteur de marche de l'addon (addon\BigiTools\Nav3D et Nav.lua) hors du jeu, dans le même Lua que l'app (nav3d.js),
// avec les vraies cartes. addNav le branche sur le faux client de l'addon (sim\addon.mjs) : la flèche s'en sert comme en jeu.
import fs from "node:fs";
import { createRequire } from "node:module";
import { neuf, fichiersDe } from "../../src/nav3d.js";

const { lua, lualib, to_luastring, to_jsstring } = createRequire(import.meta.url)("fengari");
void lualib;
const CLIENT = `
T, HORLOGE, COMBAT, CADRES, J = 0, 0, false, {}, { x = 0, y = 0, c = 0 }
function GetTime() return T end
function debugprofilestop() HORLOGE = HORLOGE + 0.05 return HORLOGE end -- chaque coup d'œil à l'heure : 0,05 ms
function InCombatLockdown() return COMBAT end
function CreateFrame() local f = { s = {}, e = {} } function f:SetScript(k, v) self.s[k] = v end function f:RegisterEvent(e) self.e[e] = true end CADRES[#CADRES + 1] = f return f end
function EVT(e) for _, f in ipairs(CADRES) do if f.e[e] and f.s.OnEvent then f.s.OnEvent(f, e) end end end
function IMAGES(s) for _ = 1, math.floor(s / 0.05 + .5) do T = T + 0.05 for _, f in ipairs(CADRES) do if f.s.OnUpdate then f.s.OnUpdate(f, 0.05) end end end end
function UnitPosition() return J.x, J.y, 0, J.c end
function UnitOnTaxi() return J.vol end function IsFlying() return false end function IsIndoors() return J.dedans end function IsFalling() return J.tombe end function IsSwimming() return false end
function GetSubZoneText() return SALLE or '' end
BigiToolsDB, BigiToolsKey = {}, "Essai"
C_AddOns = { LoadAddOn = function() return false, "MISSING" end }
function RUN(s) local v = assert(load(s))() return v == nil and "" or tostring(v) end
-- le personnage se tient là, ou y marche (7 m par seconde), et le jeu tourne
function VA(x, y, c) if c then J.c = c end J.x, J.y = x, y IMAGES(.3) end
function MARCHE(l) for _, p in ipairs(l) do local x, y = J.x, J.y local d = math.sqrt((p[1] - x) ^ 2 + (p[2] - y) ^ 2) local n = math.max(1, math.ceil(d / 1.4))
  for i = 1, n do J.x, J.y = x + (p[1] - x) * i / n, y + (p[2] - y) * i / n IMAGES(.2) end end end
function OUBLIE() J.vol = true IMAGES(.3) J.vol = nil end`;

export class NavSim {
  static async cree(...cartes) {
    const S = new NavSim(), M = (S.M = await neuf());
    M.lance(Buffer.from(CLIENT), "client");
    for (const f of ["Salles.lua", "Nav.lua"]) M.lance(Buffer.concat([Buffer.from("local function f(...) "), fs.readFileSync(new URL(`../../../addon/BigiTools/${f}`, import.meta.url)), Buffer.from("\nend f('BigiTools', NS)")]), f);
    for (const c of cartes) for (const f of fichiersDe(c)) M.lance(fs.readFileSync(f), f.pathname.split("/").pop());
    return S;
  }
  run(code) { return Buffer.from(this.M.appelle("RUN", code), "latin1").toString("utf8"); }
  // chemin calculé par l'addon (points du monde, hauteur comprise) ; { error } sans chemin
  walk(cont, [fx, fy], [tx, ty], { horde = true, z = null } = {}) {
    const r = this.run(`local w, why = BigiToolsNav.walk(${cont}, ${fx}, ${fy}, ${tx}, ${ty}, { horde = ${horde}, z = ${z ?? "nil"} })
      if not w then return "nil:" .. tostring(why) end
      local o = {} for i, p in ipairs(w.pts) do o[i] = string.format("%.2f,%.2f,%.2f", p[1], p[2], p[3]) end return table.concat(o, ";")`);
    if (r.startsWith("nil:")) return { error: r.slice(4) };
    return { points: r.split(";").map((p) => p.split(",").map(Number)) };
  }
}
// BigiToolsNav du faux client : mêmes appels, faits par le vrai moteur d'un NavSim
export function addNav(U, S) {
  lua.lua_pushjsfunction(U.L, (L) => {
    const [c, fx, fy, tx, ty, h] = to_jsstring(lua.lua_tostring(L, 1)).split(",").map(Number), r = S.walk(c, [fx, fy], [tx, ty], { horde: !!h });
    lua.lua_pushstring(L, to_luastring(r.error ? `nil:${r.error}` : r.points.map((p) => p.join(",")).join(";")));
    return 1;
  });
  lua.lua_setglobal(U.L, to_luastring("JSMARCHE"));
  U.run(`BigiToolsNavData = { [0] = {}, [1] = {} }
    BigiToolsNav = { ADDONS = {}, SANS = "pas de chemin à pied", ensure = function() return true end, forget = function() end, etage = function() end, vue = function() return true end, faux = function() return false end,
      job = function(c, fx, fy, tx, ty, o) return { n = 1, step = function()
        local s = JSMARCHE(table.concat({ c, fx, fy, tx, ty, o.horde and 1 or 0 }, ","))
        if s:sub(1, 4) == "nil:" then return nil, s:sub(5) end
        local w, x0, y0 = { pts = {}, yards = 0 } for x, y, z in s:gmatch("([^,;]+),([^,;]+),([^,;]+)") do x, y = tonumber(x), tonumber(y) w.pts[#w.pts + 1] = { x, y, tonumber(z) } if x0 then w.yards = w.yards + math.sqrt((x - x0) ^ 2 + (y - y0) ^ 2) end x0, y0 = x, y end
        return w end } end }`);
  return U;
}
