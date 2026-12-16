-- BigiTools : menu de réglages en jeu (sans commande à taper).
-- Ouverture : Ctrl+clic sur le bouton longue-vue de la minicarte, ou Échap > Options > AddOns > BigiTools, ou /bigitools.
--   Liaison en direct : activer, format Petit (position, quête suivie, cible, /bt) ou Grand (en plus : sacs et quêtes en direct),
--   déplacer la colonne de pixels à la souris. Format et position s'appliquent au rechargement de l'interface : le menu le propose.
--   En jeu : infobulle d'objet, radar de groupes, journaux de combat et de chat, bouton longue-vue.

local PURPLE = "|cff9f7fff"
local pendingReload = false

StaticPopupDialogs["BIGITOOLS_RELOAD"] = {
    text = "BigiTools : recharger l'interface pour appliquer ?\n\nL'app apprend ainsi la position et le format de la colonne.",
    button1 = "Recharger", button2 = "Plus tard",
    OnAccept = function() ReloadUI() end,
    timeout = 0, whileDead = true, hideOnEscape = true, preferredIndex = 3,
}

local f = CreateFrame("Frame", "BigiToolsOptionsFrame", UIParent, "BackdropTemplate")
f:SetSize(430, 410)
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
local cLive = Check("Activer (position, quête suivie, cible, questions /bt)", -66, function(on)
    if BigiToolsLive then BigiToolsLive.Toggle(on) end
end)
local rSmall, rBig
rSmall = Check("Petit format", -92, function()
    if DB().liveFormat ~= "petit" and DB().liveFormat ~= nil then pendingReload = true end
    DB().liveFormat = "petit" rSmall:SetChecked(true) rBig:SetChecked(false)
end)
rBig = Check("Grand format : en plus, tes sacs et tes quêtes en direct", -114, function()
    if DB().liveFormat ~= "grand" then pendingReload = true end
    DB().liveFormat = "grand" rBig:SetChecked(true) rSmall:SetChecked(false)
end)
rSmall:SetPoint("TOPLEFT", 40, -92)
rBig:SetPoint("TOPLEFT", 40, -114)
Note("Le grand format garde la même largeur : il utilise des couleurs au lieu du noir et blanc.", -140, 66)
local moving = false
local bMove
bMove = Button("Déplacer la colonne", 44, -162, 170, function()
    moving = not moving
    if BigiToolsLive then BigiToolsLive.SetMoving(moving) end
    bMove:SetText(moving and "Valider la position" or "Déplacer la colonne")
    if not moving then pendingReload = true end
end)
Button("Remettre à droite", 222, -162, 150, function()
    if BigiToolsLive then BigiToolsLive.ResetPosition() end
    pendingReload = true
end)
Note("Clique « Déplacer », attrape la colonne (cadre doré) et pose-la où elle ne te gêne pas, puis « Valider ».", -192)

-- En jeu -------------------------------------------------------------------
Heading("En jeu", -226)
local cTips = Check("Infobulle d'objet (prix HV, conseil, BiS, possessions)", -244, function(on) DB().noTips = (not on) or nil end)
local cRadar = Check("Radar de groupes (alerte quand on cherche du monde pour un donjon utile)", -268, function(on) DB().noRadar = (not on) or nil end)
local cLogs = Check("Journaux de combat et de chat (bilans de session dans l'app)", -292, function(on)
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

Button("Fermer", 150, -358, 130, function() f:Hide() end)

local function Refresh()
    local db = DB()
    cLive:SetChecked(db.live ~= false)
    local big = (db.liveFormat == "grand")
    rBig:SetChecked(big) rSmall:SetChecked(not big)
    cTips:SetChecked(not db.noTips)
    cRadar:SetChecked(not db.noRadar)
    cLogs:SetChecked(not db.noLogs)
    cBtn:SetChecked(not db.screenBtnHidden)
end
f:SetScript("OnShow", Refresh)
-- à la fermeture : fin du déplacement, et proposition de recharger si le format ou la position ont changé
f:SetScript("OnHide", function()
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
