# Le vrai code de l'addon sous Lua 5.1 (la version du jeu), avec les vrais fichiers de cartes BigiTools_Nav_* installés dans WoW.
# Lancé par tests/lua51.test.mjs ; écrit les mesures en JSON sur la sortie. Usage : python banc.py <dossier addon> <AddOns du jeu>
import sys, os, zlib, re, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "pylua"))
from lupa import lua51
ADDON, NAVS = sys.argv[1], sys.argv[2]
SIM = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sim", "addon.mjs")
rt = lua51.LuaRuntime(encoding=None, unpack_returned_tuples=True)
L = rt.execute
rt.globals()[b"ZINFLATE"] = lambda s: zlib.decompress(bytes(s))
src = open(SIM, encoding="utf-8").read()
L(re.search(r"const CLIENT = `(.*?)`;", src, re.S).group(1).encode())
L(open(os.path.join(ADDON, "Steps.lua"), "rb").read())
L(re.search(r"const UI = `(.*?)`;", src, re.S).group(1).encode())
L(open(os.path.join(ADDON, "Arrow.lua"), "rb").read())
L(b"C_EncodingUtil = { DecompressString = function(s) return ZINFLATE(s) end } Enum = Enum or {} Enum.CompressionMethod = { Deflate = 0, Zlib = 1 } C_AddOns = { LoadAddOn = function() return false, 'test' end }")
L(b"function wipe(t) for k in pairs(t) do t[k] = nil end return t end NAVNS = {}")
charge = L(b"return function(s, n) assert(loadstring(s, n))('BigiTools', NAVNS) end")
for f in [l.strip().replace("\\", "/") for l in open(os.path.join(ADDON, "BigiTools.toc"), encoding="utf-8")]:
    if f.startswith("Nav3D/") or f in ("Salles.lua", "Nav.lua"): charge(open(os.path.join(ADDON, f), "rb").read(), ("@" + f).encode())
for name in ["BigiTools_Nav_EK", "BigiTools_Nav_Kalimdor"]:
    toc = open(os.path.join(NAVS, name, name + ".toc"), encoding="utf-8").read().split("\n")
    for f in [l.strip() for l in toc if l.strip().endswith(".lua")]: L(open(os.path.join(NAVS, name, f), "rb").read())
out = {}
def mem(): L(b"collectgarbage() collectgarbage()"); return L(b"return collectgarbage('count')") / 1024
def s(v): return v.decode("utf-8") if isinstance(v, bytes) else v
base = mem()
t0 = time.time(); out["court"] = s(L(b"local w = BigiToolsNav.walk(0, 1719, -818, 2443.6, -1582.8, { horde = true }) return w and w.yards")); out["court_s"] = time.time() - t0
out["court_mo"] = mem() - base
out["far0"] = s(L(b"local r = BigiToolsNav.walk(0, 1719, -818, 2300, -5300, { horde = true }) return r and r.yards"))
out["far1"] = s(L(b"local r = BigiToolsNav.walk(1, 339, -4706, -2350, -1900, { horde = true }) return r and r.yards"))
L(b"BigiToolsNav.forget(1)") # en jeu : le continent quitté est libéré
t0 = time.time()
out["long"] = s(L(b"local j = BigiToolsNav.job(0, 1719, -818, 2300, -5300, { horde = true }) local w, why repeat w, why = j:step(300) until w or why ~= 'busy' return w and w.yards"))
out["long_s"] = time.time() - t0
out["long_mo"] = mem() - base
# flèche complète : court, long, chasse, grande carte avec OpenMap
L(r"""
SIM = { now = 1000, map = 1422, log = {}, done = {}, bag = {}, level = 58, xp = 0, xpMax = 1000, money = 0, equip = {} }
BigiToolsDB = { chars = { T = {} } } BigiToolsKey = "T"
function debugprofilestop() return 0 end function UnitFactionGroup() return "Horde" end function GetCVar() return "0" end
function IsMounted() return true end function GetUnitSpeed() return 0, 14, 0, 0 end function UnitOnTaxi() return false end function IsFlying() return false end
Minimap = CreateFrame("Frame", "Minimap") Minimap.GetZoom = function() return 0 end Minimap.GetWidth = function() return 140 end Minimap.IsVisible = function() return true end
C_Map = { GetBestMapForUnit = function() return 1422 end, GetMapPosFromWorldPos = function(c, v, map) return map, { x = (416.67 - v.y) / 4300, y = (3366.67 - v.x) / 2866.67 } end }
function CreateVector2D(x, y) return { x = x, y = y } end
local canvas = CreateFrame("Frame", "Canvas") canvas.GetWidth = function() return 1000 end canvas.GetHeight = function() return 667 end canvas.GetFrameLevel = function() return 1 end
WorldMapFrame = CreateFrame("Frame", "WorldMapFrame") WorldMapFrame.GetCanvas = function() return canvas end
WorldMapFrame.GetMapID = function() return 1422 end WorldMapFrame.GetCanvasScale = function() return 1 end
OpenMapAPI = { IsStitched = function() return true end, Showing = function() return "stitched" end, ArtTopLevel = function() return 3000 end,
  CanvasFromWorldPos = function(c, x, y) return (100000 - y) / 200000, (100000 - x) / 200000 end }
TARGET = { c = 0, X = 2443.6, Y = -1582.8, r = 8 } HUNT = nil
BigiToolsSteps.Tick = function() return { i = 1, guide = "test", total = 1, index = 1, lines = { { text = "Étape test" } }, also = {}, notes = {}, target = TARGET,
  hunt = HUNT and "Mob test" or nil, mz = HUNT and { { n = "Mob test", p = { 2450, -1590, 2500, -1600 } } } or nil } end
SIM.cont, SIM.X, SIM.Y, SIM.facing = 0, 1719, -818, 0 Fire('PLAYER_LOGIN')
""".encode())
for _ in range(8): L(b"Frame(1.1)")
out["fleche_court"] = s(L(b"return table.concat(BigiToolsArrowNav(), ' | ')"))
L(b"BigiToolsArrowWorldMap()")
out["carte_traits"] = L(b"local n = 0 for _, f in ipairs(FRAMES) do if f.kind == 'Line' and f.shown and f.parent ~= Minimap then n = n + 1 end end return n")
L(b"TARGET = { c = 0, X = 2300, Y = -5300, r = 8 }")
for _ in range(6): L(b"Frame(1.1)")
out["fleche_long"] = s(L(b"return table.concat(BigiToolsArrowNav(), ' | ')"))
L(b"TARGET = { c = 0, X = 2450, Y = -1590, r = 30 } HUNT = true SIM.X, SIM.Y = 2455, -1592")
for _ in range(3): L(b"Frame(1.1)")
out["chasse"] = s(L(b"return Texts()"))
out["erreur"] = s(L(b"return BigiToolsDB.guideError and BigiToolsDB.guideError.err"))
out["vitesse"] = L(b"return BigiToolsDB.chars.T.mountSpeed")
print(json.dumps(out))
