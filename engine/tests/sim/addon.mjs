// Fait tourner le VRAI code de l'addon (Steps.lua) hors du jeu : interpréteur Lua en JavaScript (fengari) et faux client WoW
// qui répond d'après le joueur simulé (joueur.mjs). Sert à vérifier que l'addon donne la même étape que le moteur de l'app.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { toLua, luaStr } from "../../src/guideplan.js";
import { __plan } from "../../src/guides.js";

const { lua, lauxlib, lualib, to_luastring } = createRequire(import.meta.url)("fengari");
const { XP_TO_LEVEL } = __plan;
const ADDON = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "addon", "BigiTools");

// faux client : seulement les fonctions dont Steps.lua se sert ; SIM = état du joueur simulé
const CLIENT = `
unpack = unpack or table.unpack
function wipe(t) for k in pairs(t) do t[k] = nil end return t end
SIM = { log = {}, done = {}, bag = {} }
function time() return math.floor(SIM.now) end
function GetTime() return SIM.now end
function UnitLevel() return SIM.level end
function UnitXP() return SIM.xp end
function UnitXPMax() return SIM.xpMax end
function GetMoney() return SIM.money end
function GetSubZoneText() return nil end
function GetBindLocation() return SIM.bind end
function GetInventoryItemID(_, s) return SIM.equip[s] end
C_QuestLog = {
  IsOnQuest = function(q) return SIM.log[q] ~= nil end,
  IsQuestFlaggedCompleted = function(q) return SIM.done[q] or false end,
  IsComplete = function(q) return SIM.log[q] and SIM.log[q].complete or false end,
  GetQuestObjectives = function(q) return SIM.log[q] and SIM.log[q].objectives end,
  GetTitleForQuestID = function() end,
}
C_Item = { GetItemCount = function(i) return SIM.bag[i] or 0 end, GetItemInfo = function() end }
C_Map = { GetBestMapForUnit = function() return SIM.map end }
C_Container = { GetItemCooldown = function() return SIM.hs or 0, SIM.hs and 3600 or 0, 1 end, GetContainerNumSlots = function(b) return b < 2 and 16 or 0 end,
  GetContainerNumFreeSlots = function(b) return b == 0 and SIM.free or b == 1 and 16 or 0 end, GetContainerItemInfo = function() end }
`;

export class Addon {
  constructor() {
    this.L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(this.L);
    this.run(CLIENT, "client");
    this.run(fs.readFileSync(path.join(ADDON, "Steps.lua"), "utf8"), "Steps.lua");
  }
  run(code, name = "test") {
    const { L } = this, buf = to_luastring(code);
    if (lauxlib.luaL_loadbuffer(L, buf, buf.length, to_luastring(`@${name}`)) || lua.lua_pcall(L, 0, 1, 0)) throw new Error(lua.lua_tojsstring(L, -1));
    const t = lua.lua_type(L, -1);
    const v = t === lua.LUA_TNUMBER ? lua.lua_tonumber(L, -1) : t === lua.LUA_TBOOLEAN ? !!lua.lua_toboolean(L, -1) : t === lua.LUA_TSTRING ? lua.lua_tojsstring(L, -1) : null;
    lua.lua_pop(L, 1);
    return v;
  }
  // état du joueur simulé -> faux client (et relevés du collecteur : compétences, sorts, recettes, réputations)
  // done : quêtes rendues telles que le jeu les connaît (l'app en déduit certaines : quête préalable d'une quête du journal)
  sync(p, now, done = p.char.completedQuests) {
    const c = p.char, turned = new Set(done);
    const log = {}; for (const q of c.quests) if (!turned.has(q.id)) log[q.id] = { complete: !!q.complete, objectives: Array.from(q.objectives || [], (o) => o || false).map((o) => o && ({ text: o.text || "", finished: !!o.done, numFulfilled: o.have, numRequired: o.need })) };
    const bag = {}; for (const b of Object.values(c.bags)) for (const it of b.items) bag[it.id] = (bag[it.id] || 0) + it.count;
    const equip = {}; let s = 1; for (const l of Object.values(c.equipment || {})) { const id = Number(/item:(\d+)/.exec(l)?.[1]); if (id) equip[s++] = id; }
    const max = XP_TO_LEVEL[p.live.level] || 209800;
    const sim = { now: now / 1000, level: p.live.level, xp: Math.floor((p.live.xpFrac || 0) * max), xpMax: max, money: p.live.money || 0, bind: c.bind || "", map: p.live.mapID ?? c.position?.mapID, log, bag, equip,
      done: Object.fromEntries([...turned].map((q) => [q, true])), free: Math.max(0, 16 - c.bags[0].items.length) };
    const me = { skills: c.skills, spells: c.spells, professions: c.professions, taxiMaps: c.taxiMaps, reputations: c.reputations };
    this.run(`SIM = ${toLua(sim)} BigiToolsDB = BigiToolsDB or { chars = {} } BigiToolsKey = ${luaStr(p.key)}
      local m = BigiToolsDB.chars[BigiToolsKey] or {} BigiToolsDB.chars[BigiToolsKey] = m for k, v in pairs(${toLua(me)}) do m[k] = v end`);
  }
  load(plan) { return this.run(`BigiToolsPlans = { [${luaStr(plan.key)}] = function() return ${toLua(plan)} end } return BigiToolsSteps.Load()`); }
  // un passage : numéro de l'étape affichée, ses consignes, la cible
  tick(now, pos) {
    const at = pos ? `{ c = ${pos.cont}, X = ${(32 - pos.by) * 533.33333}, Y = ${(32 - pos.bx) * 533.33333} }` : "nil";
    const s = this.run(`local s = BigiToolsSteps.Tick(${now / 1000}, ${at}) if not s then return "rien" end if s.finished then return "fin" end
      local l = {} for _, x in ipairs(s.lines) do l[#l + 1] = x.text .. (x.need and (" [" .. tostring(x.have) .. "/" .. tostring(x.need) .. "]") or "") end
      local t = s.target return s.i .. "\\t" .. (t and (t.c .. ";" .. t.X .. ";" .. t.Y) or "") .. "\\t" .. (s.next or "") .. "\\t" .. table.concat(l, "\\n")`, "tick");
    if (s === "rien" || s === "fin") return { end: s };
    const [i, t, next, ...rest] = s.split("\t"), g = t ? t.split(";").map(Number) : null;
    return { i: Number(i), target: g && { cont: g[0], X: g[1], Y: g[2] }, next, lines: rest.join("\t").split("\n"), guide: this.run("return BigiToolsSteps.Plan().id") };
  }
}

// Faux affichage : cadres, textes et textures qui retiennent ce qu'on leur donne (pour faire tourner Arrow.lua)
const UI = `
FRAMES, EVENTS, OUT = {}, {}, {}
local M = {}
local function obj(kind, name, parent) local o = setmetatable({ kind = kind, name = name, parent = parent, shown = true, scripts = {}, alpha = 1 }, { __index = function(_, k) return M[k] or function() end end }) FRAMES[#FRAMES + 1] = o if name then _G[name] = o end return o end
function M:SetScript(e, fn) self.scripts[e] = fn end
function M:RegisterEvent(e) EVENTS[e] = EVENTS[e] or {} table.insert(EVENTS[e], self) end
function M:CreateTexture() return obj("Texture", nil, self) end
function M:CreateFontString() return obj("FontString", nil, self) end
function M:CreateLine() return obj("Line", nil, self) end
function M:SetStartPoint(_, to, x, y) self.a = { x, y } self.from = to end
function M:SetEndPoint(_, to, x, y) self.b = { x, y } self.to = to end
function M:SetPoint(_, to) self.at = to end
function M:SetParent(p) self.parent = p end
function M:SetFrameLevel(l) self.level = l end
function M:GetFrameLevel() return rawget(self, "level") or 1 end
function M:SetShown(v) self.shown = v and true or false end
function M:Show() self.shown = true end
function M:Hide() self.shown = false end
function M:IsShown() return self.shown end
function M:SetText(t) self.text = t end
function M:SetRotation(a) self.rot = a end
function M:SetVertexColor(r, g, b) self.color = { r, g, b } end
function M:SetAlpha(a) self.alpha = a end
function M:SetHeight(h) self.height = h end
function M:IsMouseOver() return false end
function M:GetStringHeight() return 12 end
function CreateFrame(kind, name, parent) return obj(kind, name, parent) end
UIParent = obj("Frame", "UIParent")
GameTooltip = obj("GameTooltip", "GameTooltip")
C_Timer = { After = function(_, fn) fn() end }
date = date or (os and os.date) or function() return "00:00:00" end
function print(t) OUT[#OUT + 1] = t end
function UnitPosition() if SIM.hidden then return nil end return SIM.X, SIM.Y, 0, SIM.cont end
function GetPlayerFacing() return SIM.facing end
function Fire(e, ...) for _, f in ipairs(EVENTS[e] or {}) do f.scripts.OnEvent(f, e, ...) end end
function Frame(dt) SIM.now = SIM.now + (dt or 0.016) BigiToolsGuideFrame.scripts.OnUpdate(BigiToolsGuideFrame, dt or 0.016) end
function Arrow() for _, o in ipairs(FRAMES) do if o.kind == "Texture" and o.parent == BigiToolsGuideFrame then return o end end end
function Texts() local l = {} for _, o in ipairs(FRAMES) do if o.kind == "FontString" and o.parent == BigiToolsGuideFrame and o.shown and o.text then l[#l + 1] = o.text end end return table.concat(l, " / ") end
`;
export class AddonUI extends Addon {
  constructor() { super(); this.run(UI, "ui"); this.run(fs.readFileSync(path.join(ADDON, "Arrow.lua"), "utf8"), "Arrow.lua"); this.run(fs.readFileSync(path.join(ADDON, "Taxi.lua"), "utf8"), "Taxi.lua"); }
  // place le joueur (yards du monde) et son regard (0 = nord, sens inverse des aiguilles d'une montre)
  at({ cont, X, Y, facing = 0, hidden = false }) { this.run(`SIM.cont = ${cont} SIM.X = ${X} SIM.Y = ${Y} SIM.facing = ${facing} SIM.hidden = ${hidden}`); }
  frame(dt = 0.6) { this.run(`Frame(${dt}) Frame(0.016)`); }
  arrow() { return { shown: this.run("return Arrow().shown"), rot: this.run("return Arrow().rot"), red: this.run("return Arrow().color and Arrow().color[1]"), green: this.run("return Arrow().color and Arrow().color[2]") }; }
  texts() { return this.run("return Texts()"); }
}
