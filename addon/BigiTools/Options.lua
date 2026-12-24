-- BigiTools : menu de réglages en jeu (sans commande à taper).
-- Ouverture : Ctrl+clic sur le bouton longue-vue de la minicarte, ou Échap > Options > AddOns > BigiTools, ou /bigitools.
--   Liaison en direct : activer, forme du bloc de pixels (colonne, large, bloc, carré : même contenu), le déplacer à la souris.
--   Forme et position s'appliquent au rechargement de l'interface : le menu le propose.
--   En jeu : infobulle d'objet, radar de groupes, journaux de combat et de chat, bouton longue-vue.

local PURPLE = "|cff9f7fff"
local pendingReload = false

StaticPopupDialogs["BIGITOOLS_RELOAD"] = {
    text = "BigiTools : recharger l'interface pour appliquer les changements ?",
    button1 = "Recharger", button2 = "Plus tard",
    OnAccept = function() ReloadUI() end,
    timeout = 0, whileDead = true, hideOnEscape = true, preferredIndex = 3,
}

local f = CreateFrame("Frame", "BigiToolsOptionsFrame", UIParent, "BackdropTemplate")
f:SetSize(430, 508)
f:SetPoint("CENTER")
f:SetFrameStrata("DIALOG")
f:SetBackdrop({ bgFile = "Interface\\DialogFrame\\UI-DialogBox-Background-Dark", edgeFile = "Interface\\DialogFrame\\UI-DialogBox-Border",
    tile = true, tileSize = 32, edgeSize = 24, insets = { left = 6, right = 6, top = 6, bottom = 6 } })
f:EnableMouse(true)
f:SetMovable(true)
f:RegisterForDrag("LeftButton")
f:SetScript("OnDragStart", f.StartMoving)
f:SetScript("OnDragStop", f.StopMovingOrSizing)
f:Hide()
tinsert(UISpecialFrames, "BigiToolsOptionsFrame") -- Échap ferme le menu

local title = f:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
title:SetPoint("TOP", 0, -16)
title:SetText(PURPLE .. "BigiTools|r : réglages")
local close = CreateFrame("Button", nil, f, "UIPanelCloseButton")
close:SetPoint("TOPRIGHT", -4, -4)

local function Heading(text, y)
    local h = f:CreateFontString(nil, "OVERLAY", "GameFontNormal")
    h:SetPoint("TOPLEFT", 20, y)
    h:SetText(text)
    return h
end
local function Note(text, y, x)
    local n = f:CreateFontString(nil, "OVERLAY", "GameFontHighlightSmall")
    n:SetPoint("TOPLEFT", x or 46, y)
    n:SetWidth(360)
    n:SetJustifyH("LEFT")
    n:SetTextColor(0.7, 0.7, 0.7)
    n:SetText(text)
    return n
end
local function Check(label, y, onClick)
    local c = CreateFrame("CheckButton", nil, f, "UICheckButtonTemplate")
    c:SetPoint("TOPLEFT", 18, y)
    local t = c.Text or c.text or _G[(c:GetName() or "") .. "Text"]
    if not t then t = c:CreateFontString(nil, "OVERLAY", "GameFontHighlight") t:SetPoint("LEFT", c, "RIGHT", 2, 1) end
    t:SetText(label)
    c:SetScript("OnClick", function(self) onClick(self:GetChecked() and true or false) end)
    return c
end
local function Button(label, x, y, w, onClick)
    local b = CreateFrame("Button", nil, f, "UIPanelButtonTemplate")
    b:SetSize(w, 24)
    b:SetPoint("TOPLEFT", x, y)
    b:SetText(label)
    b:SetScript("OnClick", onClick)
    return b
end
local function DB() BigiToolsDB = BigiToolsDB or {} return BigiToolsDB end

-- Liaison en direct --------------------------------------------------------
Heading("Liaison en direct avec l'app", -48)
local cLive = Check("Activer", -66, function(on)
    if BigiToolsLive then BigiToolsLive.Toggle(on) end
end)
-- anneau autour de la minicarte, ou bloc de pixels : même contenu, rangé autrement (largeur × hauteur en pixels)
local SHAPES = { { 2, "Colonne (8 × 428)" }, { 4, "Large (16 × 216)" }, { 8, "Bloc (32 × 108)" }, { 15, "Carré (60 × 60)" } }
local shapeChecks = {}
local cRing, bMove
-- seul le bloc se déplace
local function MoveAllowed() if bMove then bMove:SetEnabled(not BigiToolsLive or not BigiToolsLive.Mode or BigiToolsLive.Mode() == "bloc") end end
local function SetShape(cols)
    DB().liveMode = "bloc"
    cRing:SetChecked(false)
    if BigiToolsLive and BigiToolsLive.SetMode then BigiToolsLive.SetMode("bloc") end
    if (tonumber(DB().liveCols) or 2) ~= cols then pendingReload = true end
    DB().liveCols = cols
    for c, cb in pairs(shapeChecks) do cb:SetChecked(c == cols) end
    if BigiToolsLive and BigiToolsLive.SetShape then BigiToolsLive.SetShape(cols) end -- aperçu immédiat à l'écran
    MoveAllowed()
end
cRing = Check("Anneau autour de la minicarte", -66, function()
    DB().liveMode = nil
    local got = BigiToolsLive and BigiToolsLive.SetMode and BigiToolsLive.SetMode("anneau")
    cRing:SetChecked(got == "anneau")
    for c, cb in pairs(shapeChecks) do cb:SetChecked(got == "bloc" and c == (tonumber(DB().liveCols) or 2)) end
    MoveAllowed()
end)
cRing:SetPoint("TOPLEFT", 150, -66)
for i, sh in ipairs(SHAPES) do
    local cb = Check(sh[2], 0, function() SetShape(sh[1]) end)
    cb:SetPoint("TOPLEFT", (i % 2 == 1) and 40 or 220, (i <= 2) and -92 or -114)
    shapeChecks[sh[1]] = cb
end
Note("Sans l'anneau : bloc de pixels, dans la forme choisie.", -140, 66)
local moving = false
bMove = Button("Déplacer la colonne", 44, -162, 170, function()
    if not moving and BigiToolsLive and BigiToolsLive.Mode() == "anneau" then return end
    moving = not moving
    if BigiToolsLive then BigiToolsLive.SetMoving(moving) end
    bMove:SetText(moving and "Valider la position" or "Déplacer la colonne")
    if not moving then pendingReload = true end
end)
Button("Position par défaut", 222, -162, 150, function()
    if BigiToolsLive then BigiToolsLive.ResetPosition() end
    pendingReload = true
end)
Note("L'anneau suit la minicarte. Seul le bloc se déplace : « Déplacer », glisser, « Valider ».", -192)

-- En jeu -------------------------------------------------------------------
Heading("En jeu", -226)
local cTips = Check("Infobulle d'objet (prix HV, conseil, BiS, possessions)", -244, function(on) DB().noTips = (not on) or nil end)
local cRadar = Check("Radar de groupes (donjons utiles)", -268, function(on) DB().noRadar = (not on) or nil end)
local cLogs = Check("Journaux de combat et de chat", -292, function(on)
    DB().noLogs = (not on) or nil
    if not on then
        if LoggingCombat then pcall(LoggingCombat, false) end
        if LoggingChat then pcall(LoggingChat, false) end
    else
        if LoggingCombat then pcall(LoggingCombat, true) end
        if LoggingChat then pcall(LoggingChat, true) end
    end
end)
local cBtn = Check("Bouton longue-vue sur la minicarte", -316, function(on)
    DB().screenBtnHidden = (not on) or nil
    if BigiToolsScreenButton then BigiToolsScreenButton:SetShown(on) end
end)

-- Guide en jeu (Arrow.lua) -------------------------------------------------
Heading("Guide en jeu", -350)
local cGuide = Check("Flèche et consignes", -368, function(on) if BigiToolsGuide then BigiToolsGuide.Toggle(on) end end)
local cArrow = Check("Flèche seule", -368, function(on) if BigiToolsGuide then BigiToolsGuide.ArrowOnly(on) end end)
cArrow:SetPoint("TOPLEFT", 220, -368)
local cTarget = Check("Bouton « Cibler » près du PNJ de l'étape", -392, function(on) DB().guideNoTarget = (not on) or nil end)
local cTaxi = Check("Destination sur la carte des vols", -416, function(on) DB().noTaxiPath = (not on) or nil end)
Button("Recentrer", 300, -394, 100, function() if BigiToolsGuide then BigiToolsGuide.ResetPosition() end end)

Button("Fermer", 150, -456, 130, function() f:Hide() end)

local function Refresh()
    local db = DB()
    cLive:SetChecked(db.live ~= false)
    local cols = tonumber(db.liveCols) or 2
    local bloc = not BigiToolsLive or not BigiToolsLive.Mode or BigiToolsLive.Mode() == "bloc"
    cRing:SetChecked(not bloc)
    for c, cb in pairs(shapeChecks) do cb:SetChecked(bloc and c == cols) end
    MoveAllowed()
    cTips:SetChecked(not db.noTips)
    cRadar:SetChecked(not db.noRadar)
    cLogs:SetChecked(not db.noLogs)
    cBtn:SetChecked(not db.screenBtnHidden)
    cGuide:SetChecked(not db.noGuide)
    cArrow:SetChecked(db.guideArrowOnly)
    cTarget:SetChecked(not db.guideNoTarget)
    cTaxi:SetChecked(not db.noTaxiPath)
end
f:SetScript("OnShow", function() Refresh() if BigiToolsLive and BigiToolsLive.SetPreview then BigiToolsLive.SetPreview(true) end end)
-- à la fermeture : fin du déplacement, et proposition de recharger si le format ou la position ont changé
f:SetScript("OnHide", function()
    if BigiToolsLive and BigiToolsLive.SetPreview then BigiToolsLive.SetPreview(false) end
    if moving then moving = false if BigiToolsLive then BigiToolsLive.SetMoving(false) end bMove:SetText("Déplacer la colonne") pendingReload = true end
    if pendingReload then pendingReload = false StaticPopup_Show("BIGITOOLS_RELOAD") end
end)

-- Échap > Options > AddOns > BigiTools : un panneau qui ouvre le menu
if Settings and Settings.RegisterCanvasLayoutCategory and Settings.RegisterAddOnCategory then
    local panel = CreateFrame("Frame")
    local t = panel:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
    t:SetPoint("TOPLEFT", 16, -16)
    t:SetText("BigiTools")
    local b = CreateFrame("Button", nil, panel, "UIPanelButtonTemplate")
    b:SetSize(200, 26)
    b:SetPoint("TOPLEFT", 16, -50)
    b:SetText("Ouvrir les réglages")
    b:SetScript("OnClick", function() if HideUIPanel and SettingsPanel then HideUIPanel(SettingsPanel) end f:Show() end)
    pcall(function() Settings.RegisterAddOnCategory(Settings.RegisterCanvasLayoutCategory(panel, "BigiTools")) end)
end

BigiToolsOptions = { Open = function() f:Show() end, Toggle = function() f:SetShown(not f:IsShown()) end }
