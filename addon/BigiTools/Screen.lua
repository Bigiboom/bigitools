-- BigiTools : bouton « screen pour l'IA ».
-- Un clic : l'addon affiche une bande en bas de l'écran le temps d'une image (marqueur de couleur + position,
-- orientation, quête suivie, cible), prend le screen, puis retire la bande. L'app BigiTools surveille le dossier
-- Screenshots, reconnaît le marqueur et envoie l'image à Claude. Les screens ordinaires (Impr. écran) n'ont pas
-- de marqueur : l'app les ignore.

local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end

local function clean(ok, ...)
    if not ok then return end
    local n = select("#", ...)
    local t = { ... }
    for i = 1, n do
        if issecret(t[i]) then t[i] = nil end
    end
    return unpack(t, 1, n)
end
local function R(fn, ...)
    if type(fn) ~= "function" then return end
    return clean(pcall(fn, ...))
end
local function F(t, k)
    if type(t) ~= "table" or issecret(t) then return nil end
    local v = t[k]
    if issecret(v) then return nil end
    return v
end

local QL = type(C_QuestLog) == "table" and C_QuestLog or nil

---------------------------------------------------------------------------
-- Infos en direct
---------------------------------------------------------------------------
local DIRS = { "N", "NO", "O", "SO", "S", "SE", "E", "NE" } -- GetPlayerFacing : 0 = nord, sens inverse des aiguilles

local function Facing()
    local f = R(GetPlayerFacing)
    if type(f) ~= "number" then return nil end
    return DIRS[math.floor((f + math.pi / 8) / (math.pi / 4)) % 8 + 1]
end

local function PositionLine()
    local zone, sub = R(GetRealZoneText), R(GetSubZoneText)
    local place = zone or "?"
    if sub and sub ~= "" and sub ~= zone then place = place .. " > " .. sub end
    local parts = { "BigiTools", place }
    local M = type(C_Map) == "table" and C_Map or nil
    local mapID = M and R(M.GetBestMapForUnit, "player")
    if mapID then
        local pos = R(M.GetPlayerMapPosition, mapID, "player")
        local x, y
        if pos and pos.GetXY then x, y = R(pos.GetXY, pos) end
        if x and y then
            parts[#parts + 1] = ("x %.1f  y %.1f  (carte %d)"):format(x * 100, y * 100, mapID)
        else
            parts[#parts + 1] = ("coordonnées indisponibles (carte %d)"):format(mapID)
        end
    end
    local dir = Facing()
    if dir then parts[#parts + 1] = "orientation " .. dir end
    local name = R(UnitName, "player") or "?"
    local level = R(UnitLevel, "player") or "?"
    local class = R(UnitClass, "player") or ""
    parts[#parts + 1] = ("%s niv %s %s"):format(name, tostring(level), class)
    return table.concat(parts, "  /  ")
end

local function TrackedQuest()
    if not QL then return nil end
    local qid
    if type(C_SuperTrack) == "table" then qid = R(C_SuperTrack.GetSuperTrackedQuestID) end
    if (not qid or qid == 0) and BigiUI and BigiUI.QueteVisee then qid = BigiUI.QueteVisee() end
    if not qid or qid == 0 then
        local n = R(QL.GetNumQuestWatches) or 0
        if n > 0 then qid = R(QL.GetQuestIDForQuestWatchIndex, 1) end
    end
    if not qid or qid == 0 then return nil end
    return qid, R(QL.IsComplete, qid) and true or false
end

local function QuestLine()
    if not QL then return "Quête suivie : inconnue" end
    local qid = TrackedQuest()
    if not qid then return "Quête suivie : aucune" end
    local title = R(QL.GetTitleForQuestID, qid) or "?"
    local done = R(QL.IsComplete, qid)
    local objs = R(QL.GetQuestObjectives, qid)
    local list = {}
    if type(objs) == "table" then
        for _, o in ipairs(objs) do
            local txt = F(o, "text")
            if txt and txt ~= "" then list[#list + 1] = (F(o, "finished") and "[fait] " or "") .. txt end
        end
    end
    local s = ("Quête suivie : %s [%d]%s"):format(title, qid, done and " (terminée, à rendre)" or "")
    if #list > 0 then s = s .. " : " .. table.concat(list, " ; ") end
    return s
end

local CLASSIF = { elite = "élite", rareelite = "rare élite", rare = "rare", worldboss = "boss" }
local function TargetLine()
    local parts = {}
    local name = R(UnitExists, "target") and R(UnitName, "target")
    if name then
        local info = {}
        local lvl = R(UnitLevel, "target")
        if lvl then info[#info + 1] = lvl == -1 and "niv ??" or ("niv " .. lvl) end
        local c = CLASSIF[R(UnitClassification, "target") or ""]
        if c then info[#info + 1] = c end
        local ctype = R(UnitCreatureType, "target")
        if ctype then info[#info + 1] = ctype end
        if R(UnitIsPlayer, "target") then info[#info + 1] = "joueur" end
        if R(UnitCanAttack, "player", "target") then info[#info + 1] = "attaquable" end
        if R(UnitIsDead, "target") then info[#info + 1] = "mort" end
        parts[#parts + 1] = ("Cible : %s (%s)"):format(name, table.concat(info, ", "))
    else
        parts[#parts + 1] = "Pas de cible"
    end
    local inInstance, kind = R(IsInInstance)
    if inInstance then parts[#parts + 1] = "en instance (" .. tostring(kind) .. ")" end
    if R(IsInGroup) then parts[#parts + 1] = "en groupe" end
    if R(UnitAffectingCombat, "player") then parts[#parts + 1] = "en combat" end
    parts[#parts + 1] = date("%H:%M")
    return table.concat(parts, "  /  ")
end

---------------------------------------------------------------------------
-- Bande affichée pendant la capture (1150 x 196 unités, collée en bas à gauche)
-- Rangée du bas (16 unités de haut) : marqueur 4 carrés magenta, cyan, jaune, magenta, puis 84 cases noir/blanc
-- de 10 unités (code-barres des données, lu par l'app sans IA), puis un carré jaune de fin.
--   version 4 | uiMapID 16 | x 10 (‰) | y 10 (‰) | orientation 4 (0-7, 15 = inconnue) | niveau 7
--   quête suivie 20 | terminée 1 | question 1 | réservé 3 | somme de contrôle 8 (somme des champs % 256)
---------------------------------------------------------------------------
local strip = CreateFrame("Frame", "BigiToolsScreenStrip", UIParent)
strip:SetSize(1150, 196)
strip:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 0, 0)
strip:SetFrameStrata("TOOLTIP")
strip:SetFrameLevel(9000)
strip:Hide()

local bg = strip:CreateTexture(nil, "BACKGROUND")
bg:SetAllPoints()
bg:SetColorTexture(0, 0, 0, 0.94)

local COLORS = { { 1, 0, 1 }, { 0, 1, 1 }, { 1, 1, 0 }, { 1, 0, 1 } }
for i, c in ipairs(COLORS) do
    local t = strip:CreateTexture(nil, "ARTWORK")
    t:SetSize(16, 16)
    t:SetPoint("BOTTOMLEFT", strip, "BOTTOMLEFT", (i - 1) * 16, 0)
    t:SetColorTexture(c[1], c[2], c[3], 1)
end

local FONT = STANDARD_TEXT_FONT or "Fonts\\FRIZQT__.TTF"
-- Ligne 1 : question du joueur (jusqu'à 2 lignes) ; 2 : position ; 3 : quête (jusqu'à 2 lignes) ; 4 : cible et état
local lines = {}
local COLOR = { { 0.4, 1, 0.4 }, { 1, 0.82, 0 }, { 0.95, 0.95, 0.95 }, { 0.95, 0.95, 0.95 } }
for i = 1, 4 do
    local fs = strip:CreateFontString(nil, "OVERLAY")
    fs:SetFont(FONT, 18, "OUTLINE")
    fs:SetWidth(1130)
    fs:SetJustifyH("LEFT")
    fs:SetJustifyV("TOP")
    local wrap = (i == 1 or i == 3)
    fs:SetWordWrap(wrap)
    if wrap and fs.SetMaxLines then fs:SetMaxLines(2) end
    fs:SetTextColor(COLOR[i][1], COLOR[i][2], COLOR[i][3])
    lines[i] = fs
end
lines[1]:SetPoint("TOPLEFT", strip, "TOPLEFT", 10, -6)
lines[2]:SetPoint("TOPLEFT", lines[1], "BOTTOMLEFT", 0, -6)
lines[3]:SetPoint("TOPLEFT", lines[2], "BOTTOMLEFT", 0, -6)
lines[4]:SetPoint("BOTTOMLEFT", strip, "BOTTOMLEFT", 10, 22) -- au-dessus du code-barres

local BITS, CELL, ROW_X = 84, 10, 64
local cells = {}
for i = 1, BITS do
    local t = strip:CreateTexture(nil, "ARTWORK")
    t:SetSize(CELL, 16)
    t:SetPoint("BOTTOMLEFT", strip, "BOTTOMLEFT", ROW_X + (i - 1) * CELL, 0)
    cells[i] = t
end
local endMark = strip:CreateTexture(nil, "ARTWORK")
endMark:SetSize(16, 16)
endMark:SetPoint("BOTTOMLEFT", strip, "BOTTOMLEFT", ROW_X + BITS * CELL, 0)
endMark:SetColorTexture(1, 1, 0, 1)

local function Encode(question)
    local fields = {}
    local function put(v, n)
        v = math.floor(tonumber(v) or 0)
        local max = 2 ^ n - 1
        if v < 0 then v = 0 elseif v > max then v = max end
        fields[#fields + 1] = { v, n }
    end
    local M = type(C_Map) == "table" and C_Map or nil
    local mapID = M and R(M.GetBestMapForUnit, "player") or 0
    local x, y
    if mapID and mapID > 0 then
        local pos = R(M.GetPlayerMapPosition, mapID, "player")
        if pos and pos.GetXY then x, y = R(pos.GetXY, pos) end
    end
    local f = R(GetPlayerFacing)
    local qid, done = TrackedQuest()
    put(1, 4)
    put(mapID or 0, 16)
    put(x and math.floor(x * 1000 + 0.5) or 1023, 10)
    put(y and math.floor(y * 1000 + 0.5) or 1023, 10)
    put(type(f) == "number" and (math.floor((f + math.pi / 8) / (math.pi / 4)) % 8) or 15, 4)
    put(R(UnitLevel, "player") or 0, 7)
    put(qid or 0, 20)
    put(done and 1 or 0, 1)
    put(question ~= "" and 1 or 0, 1)
    put(0, 3)
    local sum = 0
    for _, fv in ipairs(fields) do sum = sum + fv[1] end
    put(sum % 256, 8)
    local i = 0
    for _, fv in ipairs(fields) do
        local v, n = fv[1], fv[2]
        for k = n - 1, 0, -1 do
            i = i + 1
            local b = math.floor(v / 2 ^ k) % 2
            cells[i]:SetColorTexture(b, b, b, 1)
        end
    end
end

---------------------------------------------------------------------------
-- Capture
---------------------------------------------------------------------------
local btn
local capturing = false
local shotId = 0
local lastQuestion = ""

local function Finish(ok)
    if not capturing then return end
    capturing = false
    strip:SetScript("OnUpdate", nil)
    strip:Hide()
    if btn and not (BigiToolsDB and BigiToolsDB.screenBtnHidden) then btn:Show() end
    if ok then
        print("|cff9f7fffBigiTools|r : capture envoyée" .. (lastQuestion ~= "" and " avec la question" or "") .. ". Réponse dans l'app.")
    else
        print("|cff9f7fffBigiTools|r : échec de la capture.")
    end
end

local function Capture(question)
    if capturing then return end
    capturing = true
    shotId = shotId + 1
    local myId = shotId
    question = question and strtrim(question) or ""
    lastQuestion = question
    lines[1]:SetText(question ~= "" and ("Question : " .. question:gsub("|", "||")) or "Question : aucune (aide-moi d'après ce que je vois)")
    lines[2]:SetText(PositionLine())
    lines[3]:SetText(QuestLine())
    lines[4]:SetText(TargetLine())
    Encode(question)
    -- Interface masquée (Alt+Z) : la bande passe sur le monde pour que le marqueur reste visible
    strip:SetParent(UIParent:IsVisible() and UIParent or WorldFrame)
    strip:SetFrameStrata("TOOLTIP")
    if GameTooltip then GameTooltip:Hide() end
    if btn then btn:Hide() end
    strip:Show()
    -- Deux images affichées avant la capture : la bande est bien dessinée
    local frames = 0
    strip:SetScript("OnUpdate", function(self)
        frames = frames + 1
        if frames >= 2 then
            self:SetScript("OnUpdate", nil)
            Screenshot()
        end
    end)
    C_Timer.After(4, function() if shotId == myId then Finish(false) end end) -- filet de sécurité
end

---------------------------------------------------------------------------
-- Ligne de saisie de la question (Entrée : envoyer ; Échap : annuler ; vide : screen sans question)
---------------------------------------------------------------------------
local ask = CreateFrame("Frame", "BigiToolsAskFrame", UIParent, "BackdropTemplate")
ask:SetSize(560, 62)
ask:SetPoint("TOP", UIParent, "TOP", 0, -150)
ask:SetFrameStrata("DIALOG")
ask:SetBackdrop({ bgFile = "Interface\\DialogFrame\\UI-DialogBox-Background-Dark",
    edgeFile = "Interface\\Tooltips\\UI-Tooltip-Border", tile = true, tileSize = 16, edgeSize = 14,
    insets = { left = 3, right = 3, top = 3, bottom = 3 } })
ask:Hide()
local askTitle = ask:CreateFontString(nil, "OVERLAY", "GameFontNormal")
askTitle:SetPoint("TOPLEFT", 12, -9)
askTitle:SetText("BigiTools : question sur la capture  |cff999999(Entrée : envoyer, Échap : fermer)|r")
-- fermer sans envoyer : la croix, ou Échap même quand le curseur n'est plus dans la zone de texte
local askClose = CreateFrame("Button", nil, ask, "UIPanelCloseButton")
askClose:SetPoint("TOPRIGHT", 2, 2)
askClose:SetScript("OnClick", function() BigiToolsAskInput:ClearFocus() ask:Hide() end)
tinsert(UISpecialFrames, "BigiToolsAskFrame")
local input = CreateFrame("EditBox", "BigiToolsAskInput", ask, "BackdropTemplate")
input:SetPoint("TOPLEFT", 10, -28)
input:SetPoint("BOTTOMRIGHT", -10, 9)
input:SetFontObject(ChatFontNormal)
input:SetAutoFocus(false)
input:SetMaxLetters(220)
input:SetTextInsets(6, 6, 0, 0)
input:SetBackdrop({ bgFile = "Interface\\Buttons\\WHITE8X8", edgeFile = "Interface\\Buttons\\WHITE8X8", edgeSize = 1 })
input:SetBackdropColor(0, 0, 0, 0.6)
input:SetBackdropBorderColor(1, 0.82, 0, 0.5)
input:SetScript("OnEnterPressed", function(self)
    local q = self:GetText()
    self:ClearFocus()
    ask:Hide()
    Capture(q) -- la ligne de saisie est masquée avant la capture (2 images d'attente)
end)
input:SetScript("OnEscapePressed", function(self) self:ClearFocus() ask:Hide() end)
-- un clic dans le cadre remet le curseur dans la zone de texte
ask:EnableMouse(true)
ask:SetScript("OnMouseDown", function() input:SetFocus() end)

local function Ask()
    if capturing then return end
    if ask:IsShown() then input:ClearFocus() ask:Hide() return end
    input:SetText("")
    ask:Show()
    input:SetFocus()
end

-- API globale (raccourcis clavier, autres addons, macros)
function BigiTools_Screen(question)
    if question then Capture(question) else Ask() end
end
function BigiTools_ScreenDirect() Capture("") end

BINDING_HEADER_BIGITOOLS = "BigiTools"
BINDING_NAME_BIGITOOLS_SCREEN = "Capture avec question"
BINDING_NAME_BIGITOOLS_SCREEN_DIRECT = "Capture sans question"

---------------------------------------------------------------------------
-- Bouton sur le bord de la minicarte (clic : screen ; glisser : le déplacer autour de la carte)
-- Même placement que LibDBIcon : gère les minicartes rondes et carrées (Leatrix peut la rendre carrée).
---------------------------------------------------------------------------
local SHAPES = {
    ["ROUND"] = { true, true, true, true }, ["SQUARE"] = { false, false, false, false },
    ["CORNER-TOPLEFT"] = { false, false, false, true }, ["CORNER-TOPRIGHT"] = { false, false, true, false },
    ["CORNER-BOTTOMLEFT"] = { false, true, false, false }, ["CORNER-BOTTOMRIGHT"] = { true, false, false, false },
    ["SIDE-LEFT"] = { false, true, false, true }, ["SIDE-RIGHT"] = { true, false, true, false },
    ["SIDE-TOP"] = { false, false, true, true }, ["SIDE-BOTTOM"] = { true, true, false, false },
    ["TRICORNER-TOPLEFT"] = { false, true, true, true }, ["TRICORNER-TOPRIGHT"] = { true, false, true, true },
    ["TRICORNER-BOTTOMLEFT"] = { true, true, false, true }, ["TRICORNER-BOTTOMRIGHT"] = { true, true, true, false },
}
local DEFAULT_ANGLE = 200

local function PlaceButton(angle)
    angle = (angle or DEFAULT_ANGLE) % 360
    -- BigiUI pose son bouton à 230° : celui-ci s'écarte pour rester cliquable, l'angle choisi reste enregistré
    local autre = _G.BIGILUALanceur
    if autre and autre:IsShown() and math.abs(angle - 230) < 20 then angle = angle < 230 and 210 or 250 end
    local a = math.rad(angle)
    local x, y, q = math.cos(a), math.sin(a), 1
    if x < 0 then q = q + 1 end
    if y > 0 then q = q + 2 end
    local shape = (type(GetMinimapShape) == "function" and GetMinimapShape()) or "ROUND"
    local quad = SHAPES[shape] or SHAPES.ROUND
    -- anneau de la liaison en direct affiché : le bouton se pose juste à l'extérieur
    local out = BigiToolsRing and BigiToolsRing.Radius() or 0
    if out > 0 then
        local _, sh = GetPhysicalScreenSize()
        local r = out / (Minimap:GetEffectiveScale() * sh / 768) + 16
        btn:ClearAllPoints()
        btn:SetPoint("CENTER", Minimap, "CENTER", x * r, y * r)
        return
    end
    local w = Minimap:GetWidth() / 2 + 5
    local h = Minimap:GetHeight() / 2 + 5
    if quad[q] then
        x, y = x * w, y * h
    else
        local dw, dh = math.sqrt(2 * w * w) - 10, math.sqrt(2 * h * h) - 10
        x = math.max(-w, math.min(x * dw, w))
        y = math.max(-h, math.min(y * dh, h))
    end
    btn:ClearAllPoints()
    btn:SetPoint("CENTER", Minimap, "CENTER", x, y)
end

btn = CreateFrame("Button", "BigiToolsScreenButton", Minimap)
btn:SetSize(31, 31)
btn:SetFrameStrata("MEDIUM")
btn:SetFrameLevel(8)
btn:RegisterForClicks("LeftButtonUp", "RightButtonUp")
btn:RegisterForDrag("LeftButton")
btn:SetHighlightTexture("Interface\\Minimap\\UI-Minimap-ZoomButton-Highlight")

local back = btn:CreateTexture(nil, "BACKGROUND")
back:SetSize(20, 20)
back:SetPoint("TOPLEFT", 7, -5)
back:SetTexture("Interface\\Minimap\\UI-Minimap-Background")
local icon = btn:CreateTexture(nil, "ARTWORK")
icon:SetSize(17, 17)
icon:SetPoint("TOPLEFT", 7, -6)
icon:SetTexture("Interface\\Icons\\INV_Misc_Spyglass_03")
icon:SetTexCoord(0.05, 0.95, 0.05, 0.95)
local border = btn:CreateTexture(nil, "OVERLAY")
border:SetSize(53, 53)
border:SetPoint("TOPLEFT")
border:SetTexture("Interface\\Minimap\\MiniMap-TrackingBorder")

btn:SetScript("OnMouseDown", function() icon:SetSize(15, 15) end)
btn:SetScript("OnMouseUp", function() icon:SetSize(17, 17) end)
btn:SetScript("OnClick", function(_, button)
    if IsControlKeyDown() then if BigiToolsOptions then BigiToolsOptions.Toggle() end return end -- réglages
    if button == "RightButton" or IsShiftKeyDown() then Capture("") else Ask() end
end)
btn:SetScript("OnDragStart", function(self)
    GameTooltip:Hide()
    self:SetScript("OnUpdate", function()
        local mx, my = Minimap:GetCenter()
        local px, py = GetCursorPosition()
        local scale = Minimap:GetEffectiveScale()
        local angle = math.deg(math.atan2(py / scale - my, px / scale - mx)) % 360
        if BigiToolsDB then BigiToolsDB.minimapAngle = angle end
        PlaceButton(angle)
    end)
end)
btn:SetScript("OnDragStop", function(self) self:SetScript("OnUpdate", nil) icon:SetSize(17, 17) end)
btn:SetScript("OnEnter", function(self)
    GameTooltip:SetOwner(self, "ANCHOR_LEFT")
    GameTooltip:AddLine("BigiTools")
    GameTooltip:AddLine("Clic : capture avec question.", 1, 1, 1)
    GameTooltip:AddLine("Clic droit : capture sans question.", 1, 1, 1)
    GameTooltip:AddLine("Ctrl+clic : réglages.", 1, 0.82, 0)
    GameTooltip:AddLine("Chat : /bt <question> (sans capture).", 1, 1, 1)
    GameTooltip:AddLine("Glisser : déplacer. Masquer : /bigitools bouton.", 0.7, 0.7, 0.7)
    GameTooltip:Show()
end)
btn:SetScript("OnLeave", function() GameTooltip:Hide() end)
PlaceButton(DEFAULT_ANGLE)
function BigiToolsPlaceScreenButton() PlaceButton(BigiToolsDB and BigiToolsDB.minimapAngle) end

local ev = CreateFrame("Frame")
ev:RegisterEvent("ADDON_LOADED")
ev:RegisterEvent("PLAYER_ENTERING_WORLD")
ev:RegisterEvent("SCREENSHOT_SUCCEEDED")
ev:RegisterEvent("SCREENSHOT_FAILED")
ev:SetScript("OnEvent", function(_, event, arg)
    if event == "ADDON_LOADED" then
        if arg ~= "BigiTools" then return end
        local db = BigiToolsDB
        PlaceButton(db and db.minimapAngle)
        if db and db.screenBtnHidden then btn:Hide() end
    elseif event == "PLAYER_ENTERING_WORLD" then
        C_Timer.After(3, BigiToolsPlaceScreenButton) -- le bouton de BigiUI est créé à la connexion
    elseif event == "SCREENSHOT_SUCCEEDED" then
        Finish(true)
    elseif event == "SCREENSHOT_FAILED" then
        Finish(false)
    end
end)

-- /bigitools screen, /bigitools bouton (le reste est géré par BigiTools.lua)
local base = SlashCmdList.BIGITOOLS
SlashCmdList.BIGITOOLS = function(msg)
    local m = strtrim((msg or ""):lower())
    local q = (msg or ""):match("^%s*[sS][cC][rR][eE][eE][nN]%s*(.*)$")
    if q then if q ~= "" then Capture(q) else Ask() end return end
    if m == "bouton" then
        if not BigiToolsDB then return end
        BigiToolsDB.screenBtnHidden = not BigiToolsDB.screenBtnHidden
        btn:SetShown(not BigiToolsDB.screenBtnHidden)
        print("|cff9f7fffBigiTools|r : bouton screen " .. (BigiToolsDB.screenBtnHidden and "masqué (réaffichage : /bigitools bouton)." or "affiché."))
        return
    end
    if base then base(msg) end
end

-- /ia a été remplacé par /bt (question sans screen, dans Guide.lua) ; le screen se fait au bouton longue-vue.
