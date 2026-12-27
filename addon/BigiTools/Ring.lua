-- BigiTools : anneau de points autour de la minicarte, qui porte la liaison en direct (format v5, voir Live.lua).
-- 360 points ronds en 4 teintes, soit 2 bits par point, soit 90 octets :
--   0 à 45 : données    46 à 89 : correction (Reed-Solomon, corps GF(256), polynôme 0x11d)
--   22 octets faux sont réparés : l'anneau reste lisible avec un quart de son tour caché.
-- Les points se suivent dans l'ordre des angles : une icône ou le curseur posé dessus n'abîme que quelques octets voisins.
-- La minicarte n'est ni déplacée ni recouverte : l'anneau remplace seulement son cadre décoratif. Les icônes accrochées à ce
-- cadre (jour et nuit, courrier, groupe, longue-vue) et les coordonnées sont repoussées juste à l'extérieur.

local N, BYTES, DATA, PARITY = 360, 90, 46, 44
local STEP, DOT, EDGE = 4.8, 3.6, 4.5 -- écart des points, diamètre, marge du fond (pixels, pour une minicarte de 198)
local SHADES = { [0] = { 0x1d, 0x33, 0x40 }, { 0x2a, 0x78, 0xc8 }, { 0x46, 0xc9, 0xc0 }, { 0xee, 0xfa, 0xff } }
local TEX = "Interface\\AddOns\\BigiTools\\"
local floor, pi = math.floor, math.pi

-- Correction d'erreurs -----------------------------------------------------
local function xor(a, b)
    local r, p = 0, 1
    while a > 0 or b > 0 do
        if a % 2 ~= b % 2 then r = r + p end
        a, b, p = floor(a / 2), floor(b / 2), p * 2
    end
    return r
end
if bit and bit.bxor then xor = bit.bxor end
local EXP, LOG = {}, {}
do
    local x = 1
    for i = 0, 254 do
        EXP[i], EXP[i + 255], LOG[x] = x, x, i
        x = x * 2
        if x > 255 then x = xor(x, 0x11d) end
    end
end
local GEN = { [0] = 1 } -- polynôme générateur, du plus fort degré au plus faible
for i = 0, PARITY - 1 do
    local g = {}
    for j = 0, i + 1 do
        local a, b = GEN[j] or 0, j > 0 and GEN[j - 1] or 0
        g[j] = xor(a, b > 0 and EXP[LOG[b] + i] or 0)
    end
    GEN = g
end
local work = {}
local function Protect(bytes) -- ajoute les octets 46 à 89
    for i = 0, BYTES - 1 do work[i] = i < DATA and bytes[i] or 0 end
    for i = 0, DATA - 1 do
        local c = work[i]
        if c ~= 0 then
            local l = LOG[c]
            for j = 1, PARITY do local g = GEN[j] if g ~= 0 then work[i + j] = xor(work[i + j], EXP[LOG[g] + l]) end end
        end
    end
    for i = DATA, BYTES - 1 do bytes[i] = work[i] end
end
-- masque fixe : une page presque vide garde les quatre teintes mélangées
local MASK = {}
do local s = 7 for i = 0, BYTES - 1 do s = (s * 197 + 61) % 65536 MASK[i] = floor(s / 256) end end

-- Place des points : la même règle est dans l'app (livecodec.js, ringLayout). R = rayon de la minicarte en pixels, entier.
local function Layout(R)
    local s = math.max(1, R / 99)
    local p, per, total, k = STEP * s, {}, 0, 0
    while total < N do
        per[k] = floor(2 * pi * (R + k * p) / p)
        total, k = total + per[k], k + 1
    end
    local dots, left = {}, N
    for c = 0, k - 1 do
        local n = c == k - 1 and left or floor(N * per[c] / total + 0.5)
        left = left - n
        for i = 0, n - 1 do dots[#dots + 1] = { c = c, a = (i + (c % 2 == 1 and 0.5 or 0)) / n, r = R + c * p } end
    end
    table.sort(dots, function(x, y) if math.abs(x.a - y.a) > 1e-9 then return x.a < y.a end return x.c < y.c end)
    return dots, s, R + (k - 1) * p + EDGE * s -- points, échelle, rayon extérieur
end

-- Affichage ------------------------------------------------------------------
local ring = CreateFrame("Frame", "BigiToolsLiveRing", UIParent)
ring:SetFrameStrata("HIGH")
ring:SetFrameLevel(20)
ring:SetIgnoreParentScale(true)
ring:Hide()
local dots, back, line, arcs, north, shown = {}, {}, nil, nil, nil, {}
local radius, outer = 0, 0
local SEGMENTS = 72

local function PhysicalHeight() local _, h = GetPhysicalScreenSize() return h and h > 0 and h or 768 end
-- pixels de l'écran par unité d'un cadre
local function Pixels(f) return (f:GetEffectiveScale() or 1) * PhysicalHeight() / 768 end

-- minicarte ronde et entière à l'écran : sinon l'anneau ne peut pas en faire le tour
local function Measure()
    local mm = _G.Minimap
    if not mm or not mm.GetCenter then return end
    if type(GetMinimapShape) == "function" and GetMinimapShape() ~= "ROUND" then return end
    local x, y = mm:GetCenter()
    local w = mm:GetWidth()
    if not x or not w or w <= 0 then return end
    local k = Pixels(mm)
    local R = floor(w * k / 2 + 0.5)
    if R < 50 or R > 400 then return end
    return R, x * k, y * k, k
end

-- Ce qui est accroché au bord de la minicarte est repoussé juste à l'extérieur, au même angle
local moved = {}
local function Push(f, gap)
    if not f or not f.GetCenter or not f:IsShown() or f:IsForbidden() then return end
    local x, y = f:GetCenter()
    local mx, my = Minimap:GetCenter()
    if not x or not mx then return end
    local kf, km = Pixels(f), Pixels(Minimap)
    local dx, dy = x * kf - mx * km, y * kf - my * km
    local d, half = math.sqrt(dx * dx + dy * dy), math.max(f:GetWidth() or 0, f:GetHeight() or 0) * kf / 2
    if half > 40 or d < radius * 0.75 or d >= outer + half + gap - 0.5 or d > outer + half + 12 then return end
    if not moved[f] then moved[f] = { f:GetPoint(1) } end
    local want = (outer + half + gap) / d / kf
    f:ClearAllPoints()
    f:SetPoint("CENTER", Minimap, "CENTER", dx * want, dy * want)
end
local function FindCoords(f, depth)
    if not f or not f.GetChildren then return end
    for _, c in ipairs({ f:GetChildren() }) do
        if type(c) == "table" and c.CoordText then return c end
        local r = depth > 0 and FindCoords(c, depth - 1)
        if r then return r end
    end
end
local coords
local function Clear()
    if radius == 0 or not ring:IsShown() then return end
    local cluster = _G.MinimapCluster
    local box = cluster and cluster.MinimapContainer
    Push(cluster and cluster.DielFrame, 1)
    for _, p in ipairs({ box or false, _G.MinimapBackdrop or false }) do
        if p and p.GetChildren then for _, f in ipairs({ p:GetChildren() }) do if f ~= Minimap and f ~= MinimapBackdrop then Push(f, 1) end end end
    end
    for _, n in ipairs({ "LFGMinimapFrame", "MiniMapLFGFrame", "MiniMapMailFrame", "MiniMapBattlefieldFrame", "QueueStatusButton" }) do Push(_G[n], 1) end
    coords = coords or FindCoords(cluster, 3) or FindCoords(_G.MinimapBackdrop, 1)
    if coords then
        if not moved[coords] then moved[coords] = { coords:GetPoint(1) } end
    end
    -- boutons des autres addons (bibliothèque commune LibDBIcon)
    local lib = LibStub and LibStub("LibDBIcon-1.0", true)
    if lib and lib.SetButtonRadius then pcall(lib.SetButtonRadius, lib, (outer - radius + 15) / Pixels(Minimap)) end
    if BigiToolsPlaceScreenButton then BigiToolsPlaceScreenButton() end
    if coords then
        -- un bouton d'addon rangé en bas : les coordonnées se mettent à côté, à la même hauteur ; dessous, elles tomberaient sur le suivi des quêtes
        local mx, my = Minimap:GetCenter()
        local km, kc = Pixels(Minimap), Pixels(coords)
        local large = math.max(28, (coords.CoordText.GetStringWidth and coords.CoordText:GetStringWidth() or 0) * kc / 2)
        local pris, essais = {}, { 0 }
        local boutons = { _G.BigiToolsScreenButton or false, _G.BIGILUALanceur or false }
        for _, n in ipairs(lib and lib.GetButtonList and lib:GetButtonList() or {}) do boutons[#boutons + 1] = lib.GetMinimapButton and lib:GetMinimapButton(n) or false end
        for _, f in ipairs(boutons) do
            local x, y = nil, nil
            if f and f:IsShown() then x, y = f:GetCenter() end
            if x and mx then
                local kf = Pixels(f)
                local half = (f:GetHeight() or 0) * kf / 2
                local b = { x * kf - mx * km, my * km - y * kf, half }
                if b[2] > 0 then
                    pris[#pris + 1] = b
                    essais[#essais + 1] = b[1] + half + large + 4
                    essais[#essais + 1] = b[1] - half - large - 4
                end
            end
        end
        table.sort(essais, function(a, b) return math.abs(a) < math.abs(b) end)
        -- hauteur où le texte longe l'anneau sans le toucher, puis la première place sans bouton
        local px, py
        for _, x in ipairs(essais) do
            local pres = math.max(0, math.abs(x) - large)
            local y, libre = math.sqrt(math.max(0, outer * outer - pres * pres)) + 13, pres < outer
            for _, b in ipairs(pris) do if math.abs(x - b[1]) < b[3] + large + 2 and math.abs(y - b[2]) < b[3] + 8 then libre = false end end
            if libre then px, py = x, y break end
        end
        if not px then
            px, py = 0, outer + 13
            for _, b in ipairs(pris) do if math.abs(b[1]) < b[3] + large then py = math.max(py, b[2] + b[3] + 8) end end
        end
        coords:ClearAllPoints()
        coords:SetPoint("CENTER", Minimap, "CENTER", px / kc, -py / kc)
    end
end
local function Restore()
    for f, p in pairs(moved) do if p[1] then f:ClearAllPoints() f:SetPoint(unpack(p)) end end
    moved = {}
    local lib = LibStub and LibStub("LibDBIcon-1.0", true)
    if lib and lib.SetButtonRadius then pcall(lib.SetButtonRadius, lib, 5) end
    if BigiToolsPlaceScreenButton then BigiToolsPlaceScreenButton() end
end

local function Circle(file, layer, sub)
    local t = ring:CreateTexture(nil, layer, nil, sub)
    t:SetTexture(TEX .. file)
    t:SetPoint("CENTER")
    return t
end
local function Draw(R)
    local places, s, out = Layout(R)
    radius, outer = R, out
    ring:SetSize(2 * out, 2 * out)
    -- fond sombre : 72 traits épais mis bout à bout
    local inner = R * 0.95
    local mid, thick = (inner + out) / 2, out - inner
    for i = 1, SEGMENTS do
        local l = back[i] or ring:CreateLine(nil, "BACKGROUND")
        back[i] = l
        local a, b = (i - 1) * 2 * pi / SEGMENTS, (i + 0.15) * 2 * pi / SEGMENTS
        l:SetColorTexture(0x06 / 255, 0x0b / 255, 0x0f / 255, 1)
        l:SetThickness(thick)
        l:SetStartPoint("CENTER", ring, math.cos(a) * mid, math.sin(a) * mid)
        l:SetEndPoint("CENTER", ring, math.cos(b) * mid, math.sin(b) * mid)
    end
    for i, d in ipairs(places) do
        local t = dots[i]
        if not t then
            t = ring:CreateTexture(nil, "ARTWORK")
            t:SetTexture(TEX .. "RingDot.tga")
            if t.SetSnapToPixelGrid then t:SetSnapToPixelGrid(false) t:SetTexelSnappingBias(0) end
            dots[i] = t
        end
        local a = d.a * 2 * pi
        t:SetSize(DOT * s, DOT * s)
        t:ClearAllPoints()
        t:SetPoint("CENTER", ring, "CENTER", math.sin(a) * d.r, math.cos(a) * d.r) -- départ en haut, sens des aiguilles
    end
    -- liserés, lueurs qui tournent, repère du nord : décor, hors des points
    if not line then
        line = { Circle("RingLine.tga", "BORDER"), Circle("RingLine.tga", "BORDER") }
        for _, t in ipairs(line) do t:SetVertexColor(0.27, 0.79, 0.75, 0.34) end
        arcs = Circle("RingArc.tga", "BORDER", 1)
        arcs:SetVertexColor(0.45, 0.88, 1, 0.8)
        north = Circle("RingNorth.tga", "BORDER", 1)
        north:SetVertexColor(0.93, 0.98, 1, 0.9)
    end
    -- le trait des images est à 122 pixels du centre, sur 256 de large
    line[1]:SetSize(out * 256 / 122, out * 256 / 122)
    line[2]:SetSize(inner * 256 / 122, inner * 256 / 122)
    arcs:SetSize((out + 2 * s) * 256 / 122, (out + 2 * s) * 256 / 122)
    north:SetSize(11 * s, 11 * s)
end

local function Shade(i, code)
    if shown[i] == code then return end
    shown[i] = code
    local c = SHADES[code]
    dots[i]:SetVertexColor(c[1] / 255, c[2] / 255, c[3] / 255, 1)
end

-- lent balancement des lueurs ; le nord suit la minicarte si elle tourne avec le personnage
local clock, around = 0, 0
local function Animate(dt)
    clock, around = clock + dt, around - dt
    if arcs then arcs:SetRotation(-clock * 0.25) end
    if around > 0 or not north then return end
    around = 0.1
    local f = (GetCVar and GetCVar("rotateMinimap") == "1") and GetPlayerFacing and GetPlayerFacing() or 0
    if issecretvalue and issecretvalue(f) then f = 0 end
    north:SetPoint("CENTER", ring, "CENTER", math.sin(f) * (outer + 5), math.cos(f) * (outer + 5))
    north:SetRotation(-f)
end

BigiToolsRing = {
    Layout = Layout, BYTES = DATA,
    -- place l'anneau autour de la minicarte ; faux si c'est impossible (minicarte carrée, absente ou coupée par le bord)
    Place = function()
        local R, x, y = Measure()
        if not R then return false end
        local _, _, out = Layout(R)
        local w, h = UIParent:GetWidth() * Pixels(UIParent), UIParent:GetHeight() * Pixels(UIParent)
        if x - out < 0 or y - out < 0 or x + out > w or y + out > h then return false end
        ring:SetScale(768 / PhysicalHeight())
        if R ~= radius then Draw(R) end
        ring:ClearAllPoints()
        ring:SetPoint("CENTER", Minimap, "CENTER")
        return true
    end,
    -- la minicarte a changé de taille ou de place depuis le dernier passage
    Changed = function() local R = Measure() return R ~= (radius > 0 and radius or nil) end,
    Show = function(on) ring:SetShown(on) if on then Clear() else Restore() end end,
    Clear = Clear,
    -- 46 octets (indices 0 à 45) : corrigés, masqués, dessinés
    Paint = function(bytes)
        Protect(bytes)
        for i = 1, N do
            local b = floor((i - 1) / 4)
            Shade(i, floor(xor(bytes[b], MASK[b]) / 4 ^ (3 - (i - 1) % 4)) % 4)
        end
    end,
    Animate = Animate,
    -- rayon extérieur en pixels de l'écran, 0 si l'anneau n'est pas affiché
    Radius = function() return ring:IsShown() and outer or 0 end,
    Geometry = function() local R, x, y = Measure() if R then return { x = x, y = y, r = R, out = outer } end end,
    frame = ring,
}
