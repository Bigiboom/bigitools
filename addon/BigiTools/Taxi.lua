-- Carte des vols : la destination conseillée par le guide est entourée et reliée au point de départ (« /bigitools vol » pour couper).
-- Deux fenêtres selon le client : TaxiFrame (boutons TaxiButton<n>) et FlightMapFrame (repères posés sur la carte). Rien n'est
-- cliqué ni modifié : un calque à part, accroché aux repères du jeu, qui suit leurs déplacements et le zoom.
local S = BigiToolsSteps
if not S then return end
local function DB() BigiToolsDB = BigiToolsDB or {} return BigiToolsDB end
local function try(fn, ...) if type(fn) ~= "function" then return nil end local ok, a = pcall(fn, ...) if ok then return a end end
local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end
local GOLD = { 1, 0.82, 0.2 }

-- points de vol de la fenêtre ouverte : { slot, id, name, state } (state : 0 = ici, 1 = accessible, 2 = non découvert)
local KIND = { CURRENT = 0, REACHABLE = 1 }
local function Nodes()
    local out, by = {}, {}
    local map = try(GetTaxiMapID)
    for _, n in ipairs(map and C_TaxiMap and try(C_TaxiMap.GetAllTaxiNodes, map) or {}) do
        if n.slotIndex then out[#out + 1] = { slot = n.slotIndex, id = n.nodeID, name = n.name, state = n.state } by[n.slotIndex] = out[#out] end
    end
    for i = 1, try(NumTaxiNodes) or 0 do
        local kind = try(TaxiNodeGetType, i)
        if not by[i] then out[#out + 1] = { slot = i, name = try(TaxiNodeName, i), state = KIND[kind] or 2 }
        elseif kind and KIND[kind] then by[i].state = KIND[kind] end
    end
    return out
end
local function short(n) return n and (n:gsub(",.*$", "")) end
local function find(nodes, want)
    for _, n in ipairs(nodes) do if want.id and n.id == want.id then return n end end
    for _, n in ipairs(nodes) do if want.n and not n.id and short(n.name) == want.n then return n end end
end

-- fenêtre affichée, et repère d'un emplacement
local function Window()
    local fm, tf = FlightMapFrame, TaxiFrame
    if fm and fm.IsShown and fm:IsShown() then return fm, fm.ScrollContainer or fm, true end
    if tf and tf.IsShown and tf:IsShown() then return tf, TaxiRouteMap or tf, false end
end
local function Pin(win, modern, slot)
    if not modern then return _G["TaxiButton" .. slot] end
    if not win.EnumeratePinsByTemplate then return nil end
    for p in win:EnumeratePinsByTemplate("FlightMap_FlightPointPinTemplate") do
        if p.taxiNodeData and p.taxiNodeData.slotIndex == slot then return p end
    end
end

local layer, ring, glow, label, lines = nil, nil, nil, nil, {}
local function Layer()
    if layer then return end
    layer = CreateFrame("Frame", "BigiToolsTaxiLayer", UIParent)
    layer:EnableMouse(false)
    glow = layer:CreateTexture(nil, "OVERLAY", nil, 1)
    glow:SetTexture("Interface\\AddOns\\BigiTools\\ArrowGlow")
    glow:SetSize(64, 64)
    ring = layer:CreateTexture(nil, "OVERLAY", nil, 2)
    ring:SetTexture("Interface\\AddOns\\BigiTools\\ArrowRing")
    ring:SetSize(46, 46)
    for _, t in ipairs({ glow, ring }) do t:SetVertexColor(GOLD[1], GOLD[2], GOLD[3]) t:Hide() end
    label = layer:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
    label:SetPoint("TOP", layer, "TOP", 0, -10)
    label:SetShadowOffset(1, -1)
    label:SetShadowColor(0, 0, 0, 1)
    layer:SetScript("OnUpdate", function(self, dt)
        self.at = (self.at or 0) + dt
        glow:SetAlpha(0.55 + 0.45 * math.sin(self.at * 4))
    end)
end
local function Clear()
    if not layer then return end
    for _, l in ipairs(lines) do l:Hide() end
    ring:Hide() glow:Hide() label:Hide() layer:Hide()
end
local function Line(i, a, b)
    local l = lines[i]
    if not l then
        l = layer:CreateLine(nil, "OVERLAY", nil, 0)
        l:SetThickness(5)
        l:SetColorTexture(GOLD[1], GOLD[2], GOLD[3], 0.95)
        lines[i] = l
    end
    l:SetStartPoint("CENTER", a, 0, 0)
    l:SetEndPoint("CENTER", b, 0, 0)
    l:Show()
end

-- true : fenêtre prête (tracé posé, ou rien à montrer)
local function Draw()
    Clear()
    if DB().noGuide or DB().noTaxiPath or not S.Plan() then return true end
    if type(BigiUI) == "table" and BigiUI.GuideActif and BigiUI.GuideActif() then return true end -- guide suivi par BigiUI
    local win, area, modern = Window()
    if not win then return false end
    local nodes, here = Nodes(), nil
    if #nodes == 0 then return false end
    for _, n in ipairs(nodes) do if n.state == 0 then here = n end end
    local x, y, _, c
    if UnitPosition then x, y, _, c = UnitPosition("player") end
    if issecret(x) or issecret(y) or issecret(c) or type(x) ~= "number" or type(y) ~= "number" or not c then x = nil end
    local wants, other = S.Flights(x and { c = c, X = x, Y = y } or nil, here and here.id)
    local dest, unknown
    for _, w in ipairs(wants) do
        local n = find(nodes, w)
        if n and n.state == 1 then dest = n break end
        if n and n.state == 2 then unknown = unknown or n end
    end
    local pin = dest and Pin(win, modern, dest.slot)
    if dest and not pin then return false end
    if not (dest or unknown or other) then return true end
    Layer()
    layer:SetParent(area)
    layer:ClearAllPoints()
    layer:SetAllPoints(area)
    layer:SetFrameLevel((area:GetFrameLevel() or 1) + 50)
    layer:Show()
    if dest then
        -- étapes du vol données par le jeu ; à défaut, une ligne directe
        local hops, k = try(GetNumRoutes, dest.slot) or 0, 0
        for h = 1, hops do
            local a, b = try(TaxiGetNodeSlot, dest.slot, h, true), try(TaxiGetNodeSlot, dest.slot, h, false)
            local pa, pb = a and Pin(win, modern, a), b and Pin(win, modern, b)
            if pa and pb then k = k + 1 Line(k, pa, pb) else for i = 1, k do lines[i]:Hide() end k = 0 break end
        end
        local from = k == 0 and here and Pin(win, modern, here.slot)
        if from then Line(1, from, pin) end
        for _, t in ipairs({ glow, ring }) do t:ClearAllPoints() t:SetPoint("CENTER", pin, "CENTER") t:Show() end
        label:SetText("Destination : " .. (short(dest.name) or "?"))
    elseif unknown then label:SetText("Point de vol non découvert : " .. (short(unknown.name) or "?"))
    else label:SetText("Aucun vol conseillé d'ici · " .. other) end
    label:Show()
    return true
end

-- la fenêtre et ses repères peuvent arriver quelques images après l'événement
local open = 0
local function Try(token, left)
    if token ~= open then return end
    local ok, r = pcall(Draw)
    if not ok then DB().guideError = { t = time(), err = "carte des vols : " .. tostring(r) } pcall(Clear) return end
    if not r and left > 0 then C_Timer.After(0.1, function() Try(token, left - 1) end) end
end
local ev = CreateFrame("Frame")
for _, e in ipairs({ "TAXIMAP_OPENED", "TAXIMAP_CLOSED" }) do pcall(ev.RegisterEvent, ev, e) end
ev:SetScript("OnEvent", function(_, e)
    open = open + 1
    if e == "TAXIMAP_CLOSED" then Clear() return end
    local token = open
    C_Timer.After(0, function() Try(token, 10) end)
end)
