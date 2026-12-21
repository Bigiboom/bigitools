// Fait tourner le VRAI moteur de marche de l'addon (addon\BigiTools\Nav.lua) hors du jeu (fengari), nourri des mêmes cartes que
// navgrid.js : sert à vérifier que la flèche calcule en jeu les mêmes chemins que l'app.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { nav } from "../../src/navgrid.js";
import { trailPages } from "../../src/navpack.js";

const { lua, lauxlib, lualib, to_luastring, to_jsstring } = createRequire(import.meta.url)("fengari");
const ADDON = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "addon", "BigiTools");
const { ascenseurs: LIFTS, sousterre: UNDER } = JSON.parse(fs.readFileSync(new URL("../../data/sorties.json", import.meta.url), "utf8"));

// ajoute le moteur de marche et ses cartes à un Lua déjà prêt (t.L, t.run) : NavSim, ou le faux client de l'addon (sim\addon.mjs)
export function addNav(t) {
  const { L } = t;
  t.run(fs.readFileSync(path.join(ADDON, "Nav.lua"), "utf8"), "Nav.lua");
  // pages : « carte:champ:grappe » -> octets décompressés, lus par navgrid.js (les mêmes que dans les addons de cartes)
  const trails = new Map();
  lua.lua_pushjsfunction(L, (Ls) => {
    const s = to_jsstring(lua.lua_tostring(Ls, 1)), [cont, field, k] = s.split(":"), c = Number(cont);
    let raw = null;
    if (field === "trail") { if (!trails.has(c)) trails.set(c, trailPages(c, nav(c).m)); raw = trails.get(c).get(Number(k)) || null; }
    else raw = nav(c)?.page(field, Number(k)) || null;
    if (raw) lua.lua_pushstring(Ls, new Uint8Array(raw)); else lua.lua_pushnil(Ls);
    return 1;
  });
  lua.lua_setglobal(L, to_luastring("JSPAGE"));
  t.run("BigiToolsNav.inflate = function(s) return JSPAGE(s) end BigiToolsNavData = {}");
  // carte d'un continent servie par navgrid.js (mêmes ascenseurs et villes sous terre que l'addon de cartes)
  t.loadMap = (cont) => {
    const m = nav(cont).m;
    const lifts = LIFTS.filter((l) => l.cont === cont).map((l) => `{ X = ${l.X}, Y = ${l.Y}, bas = ${l.bas}, haut = ${l.haut}, secs = ${l.secs} }`).join(",");
    const under = Object.entries(UNDER).filter(([, u]) => u.cont === cont).map(([id, u]) => `[${id}] = { monde = { ${u.monde.join(",")} }, hauteur = { ${u.hauteur.join(",")} } }`).join(",");
    t.run(`local pages = {}
      for _, f in ipairs({ "grid", "height", "floor", "class", "graph", "trail" }) do
        pages[f] = setmetatable({}, { __index = function(tt, k) local s = "${cont}:" .. f .. ":" .. k rawset(tt, k, s) return s end })
      end
      BigiToolsNavData[${cont}] = { cont = ${cont}, cx0 = ${m.cx0}, cy0 = ${m.cy0}, nx = ${m.nx}, ny = ${m.ny}, zstep = ${m.zstep}, lifts = { ${lifts} }, under = { ${under} }, pages = pages }`);
  };
  return t;
}

export class NavSim {
  constructor() {
    const L = (this.L = lauxlib.luaL_newstate());
    lualib.luaL_openlibs(L);
    addNav(this);
  }
  run(code, name = "test") {
    const { L } = this, buf = typeof code === "string" ? to_luastring(code) : new Uint8Array(code); // fichiers de cartes : octets tels quels
    if (lauxlib.luaL_loadbuffer(L, buf, buf.length, to_luastring(`@${name}`)) || lua.lua_pcall(L, 0, 1, 0)) throw new Error(lua.lua_tojsstring(L, -1));
    const v = lua.lua_type(L, -1) === lua.LUA_TSTRING ? lua.lua_tojsstring(L, -1) : lua.lua_type(L, -1) === lua.LUA_TNUMBER ? lua.lua_tonumber(L, -1) : null;
    lua.lua_pop(L, 1);
    return v;
  }
  load(cont) { this.loadMap(cont); }
  // chemin à pied calculé par l'addon (points du monde) ; null sans chemin
  walk(cont, [fx, fy], [tx, ty], { horde = true, mapFrom = null, mapTo = null } = {}) {
    const r = this.run(`local w, why = BigiToolsNav.walk(${cont}, ${fx}, ${fy}, ${tx}, ${ty}, { horde = ${horde}, mapFrom = ${mapFrom ?? "nil"}, mapTo = ${mapTo ?? "nil"} })
      if not w then return "nil:" .. tostring(why) end
      local o = {} for i, p in ipairs(w.pts) do o[i] = string.format("%.2f,%.2f", p[1], p[2]) end return table.concat(o, ";")`);
    if (r.startsWith("nil:")) return { error: r.slice(4) };
    return { points: r.split(";").map((p) => p.split(",").map(Number)) };
  }
}
