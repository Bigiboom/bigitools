// Banc de l'anneau : le vrai Ring.lua et le vrai Live.lua dans le faux client, puis une image de l'écran dessinée d'après eux.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AddonUI } from "./addon.mjs";
import { ringLayout } from "../../../app/renderer/livecodec.js";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "addon", "BigiTools");
const CLIENT = (at, [W, H]) => `
CONT = {} for b = 0, 4 do CONT[b] = { 24, {} } for s = 1, 24 do CONT[b][2][s] = { 1000 + b * 100 + s, 1 } end end
C_Timer.NewTicker = function() end
Enum = { BagIndex = { Keyring = -1, ReagentBag = 5, CharacterBankTab_9 = 14 } } function InCombatLockdown() return false end
SIM.now, SIM.level, SIM.xp, SIM.xpMax, SIM.money, SIM.map, SIM.equip = 1000, 30, 10, 100, 12345, 1422, {}
function UnitName() return "Testeur" end function GetPhysicalScreenSize() return ${W}, ${H} end
function UnitClass() return "Mage", "MAGE", 8 end function UnitHealth() return 50 end function UnitHealthMax() return 100 end
UnitPower, UnitPowerMax = UnitHealth, UnitHealthMax
function UnitExists() return false end function UnitGUID() return "Player-1-0001" end function UnitIsUnit() return false end
function IsInRaid() return false end function GetNumSubgroupMembers() return 0 end function IsInInstance() return false, "none" end
C_Container.GetContainerNumSlots = function(b) return CONT[b] and CONT[b][1] or 0 end C_Container.GetContainerNumFreeSlots = function() return 1 end
C_Container.GetContainerItemInfo = function(b, s) local i = CONT[b] and CONT[b][2][s] return i and { itemID = i[1], stackCount = i[2] } end
C_QuestLog.GetNumQuestLogEntries = function() return 0 end C_QuestLog.GetInfo = function() end C_QuestLog.IsFailed = function() return false end
C_QuestLog.GetNumQuestWatches = function() return 0 end
C_Map.GetPlayerMapPosition = function() return { GetXY = function() return 0.4, 0.5 end } end
function GetMinimapShape() return "ROUND" end
local cf = CreateFrame
CreateFrame = function(k, n, p) local o = cf(k, n, p) if n then _G[n] = o end
  for _, m in ipairs({ "GetLeft", "GetTop", "GetWidth", "GetHeight" }) do o[m] = function() return 8 end end
  if n == "BigiToolsLiveRing" then
    DOTS = {}
    o.CreateLine = function() return setmetatable({}, { __index = function() return function() end end }) end
    o.CreateTexture = function() local t = {} t.SetTexture = function(s, f) if f:find("RingDot") then DOTS[#DOTS + 1] = s end end
      t.SetVertexColor = function(s, r, g, b) s.c = { math.floor(r * 255 + .5), math.floor(g * 255 + .5), math.floor(b * 255 + .5) } end
      return setmetatable(t, { __index = function() return function() end end }) end
  end
  return o end
UIParent = UIParent or CreateFrame("Frame", "UIParent") UIParent.GetEffectiveScale = function() return 768 / ${H} end UIParent.GetWidth = function() return ${W} end UIParent.GetHeight = function() return ${H} end
Minimap = CreateFrame("Frame", "Minimap") local E = 0.8 -- échelle de l'interface : les mesures du jeu ne sont pas en pixels
Minimap.GetEffectiveScale = function() return E end
local K = E * ${H} / 768
Minimap.GetCenter = function() return ${at.x} / K, ${H - at.y} / K end Minimap.GetWidth = function() return ${at.r * 2} / K end Minimap.GetHeight = Minimap.GetWidth
Minimap.GetChildren = function() end
`;
export function ringAddon(extra = "", at = { x: 1793.5, y: 156.5, r: 99 }, size = [1920, 1080]) {
  const a = new AddonUI();
  a.run(`${CLIENT(at, size)} BigiToolsDB = {} ${extra}`);
  for (const f of ["Ring", "Live"]) a.run(fs.readFileSync(path.join(DIR, `${f}.lua`), "utf8").replace(/\r/g, ""), `${f}.lua`);
  a.run('Fire("PLAYER_LOGIN")');
  return a;
}
// teintes des 360 points, image après image
export function* frames(a, n) {
  for (let i = 0; i < n; i++) {
    a.run("SIM.now = SIM.now + 0.21 BigiToolsLiveRing.scripts.OnUpdate(BigiToolsLiveRing, 0.21)");
    yield a.run('local t = {} for i, d in ipairs(DOTS) do t[i] = table.concat(d.c, ",") end return table.concat(t, ";")').split(";").map((c) => c.split(",").map(Number));
  }
}
// décors : 0 herbe, 1 ciel et neige, 2 nuit bleue (le plus proche des teintes de l'anneau)
const SCENES = [[70, 90, 40, 60], [205, 190, 225, 40], [22, 34, 52, 34]];
export function paint(W, H, at, dots, { scene = 0, hide, hideColor, gamma = 1, dim = 1 } = {}) {
  const d = new Uint8ClampedArray(W * H * 4), [r0, g0, b0, amp] = SCENES[scene], L = ringLayout(at.r), dot = 1.8 * L.s;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4, n = (Math.sin(x * 0.031 + y * 0.017) + Math.sin(x * 0.11 - y * 0.07) * 0.6 + (((x * 73856093) ^ (y * 19349663)) & 255) / 255 - 0.5) * amp * 0.5;
    d[o] = r0 + n; d[o + 1] = g0 + n; d[o + 2] = b0 + n; d[o + 3] = 255;
  }
  if (dots) {
    const m = Math.ceil(L.out) + 2, x0 = Math.max(0, Math.floor(at.x - m)), y0 = Math.max(0, Math.floor(at.y - m)), x1 = Math.min(W, Math.ceil(at.x + m)), y1 = Math.min(H, Math.ceil(at.y + m));
    const mix = (o, c, k) => { for (let j = 0; j < 3; j++) d[o + j] = d[o + j] * (1 - k) + c[j] * k; };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { // fond de la couronne
      const q = Math.hypot(x + 0.5 - at.x, y + 0.5 - at.y);
      if (q > at.r * 0.95 && q < L.out) mix((y * W + x) * 4, [6, 11, 15], 1);
    }
    dots.forEach((c, i) => {
      const cx = at.x + L.x[i], cy = at.y + L.y[i];
      for (let y = Math.floor(cy - dot - 1); y <= cy + dot + 1; y++) for (let x = Math.floor(cx - dot - 1); x <= cx + dot + 1; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        let k = 0;
        for (let a = 0; a < 16; a++) if (Math.hypot(x + ((a % 4) + 0.5) / 4 - cx, y + ((a >> 2) + 0.5) / 4 - cy) <= dot) k++;
        if (k) mix((y * W + x) * 4, c, k / 16);
      }
    });
    if (hide) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const dx = x + 0.5 - at.x, dy = y + 0.5 - at.y, a = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1, q = Math.hypot(dx, dy);
      if (q > at.r * 0.95 && (a - hide.a + 1) % 1 < hide.w) mix((y * W + x) * 4, hideColor, 1);
    }
  }
  if (gamma !== 1 || dim !== 1) for (let i = 0; i < d.length; i++) if (i % 4 !== 3) d[i] = 255 * dim * (d[i] / 255) ** gamma;
  return chroma(d, W, H);
}
// flux vidéo : la couleur est gardée une fois pour 4 pixels, la luminosité partout
function chroma(d, W, H) {
  for (let y = 0; y < H - 1; y += 2) for (let x = 0; x < W - 1; x += 2) {
    const q = [0, 4, W * 4, W * 4 + 4].map((k) => (y * W + x) * 4 + k);
    let u = 0, v = 0; const Y = q.map((o) => { const l = 0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2]; u += (d[o + 2] - l) / 4; v += (d[o] - l) / 4; return Math.round(l); });
    q.forEach((o, i) => { d[o] = Y[i] + v; d[o + 2] = Y[i] + u; d[o + 1] = Y[i] - (0.299 * v + 0.114 * u) / 0.587; });
  }
  return d;
}
export function resize(d, W, H, k) { // réduction lissée, comme une capture demandée plus petite que la fenêtre
  const w = Math.round(W * k), h = Math.round(H * k), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = (x + 0.5) / k - 0.5, sy = (y + 0.5) / k - 0.5, x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
    for (let j = 0; j < 4; j++) {
      const p = (a, b) => d[(Math.max(0, Math.min(H - 1, b)) * W + Math.max(0, Math.min(W - 1, a))) * 4 + j];
      out[(y * w + x) * 4 + j] = (p(x0, y0) * (1 - fx) + p(x0 + 1, y0) * fx) * (1 - fy) + (p(x0, y0 + 1) * (1 - fx) + p(x0 + 1, y0 + 1) * fx) * fy;
    }
  }
  return out;
}
// découpe autour d'une minicarte : [données, largeur, hauteur, place attendue dans la découpe]
export function crop(d, W, H, at) {
  const m = Math.ceil(ringLayout(Math.round(at.r)).out) + 12, x0 = Math.max(0, Math.floor(at.x - m)), y0 = Math.max(0, Math.floor(at.y - m));
  const w = Math.min(W, Math.ceil(at.x + m)) - x0, h = Math.min(H, Math.ceil(at.y + m)) - y0, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) out.set(d.subarray(((y0 + y) * W + x0) * 4, ((y0 + y) * W + x0 + w) * 4), y * w * 4);
  return [out, w, h, { cx: at.x - x0, cy: at.y - y0, r: at.r }];
}
// le même résultat, sans dessiner tout l'écran : seulement le carré autour de la minicarte
export function view(W, H, at, dots, opt) {
  const m = Math.ceil(ringLayout(at.r).out) + 12, x0 = Math.max(0, Math.floor(at.x - m)), y0 = Math.max(0, Math.floor(at.y - m));
  const w = Math.min(W, Math.ceil(at.x + m)) - x0, h = Math.min(H, Math.ceil(at.y + m)) - y0, near = { ...at, x: at.x - x0, y: at.y - y0 };
  return [paint(w, h, near, dots, opt), w, h, { cx: near.x, cy: near.y, r: at.r }];
}
