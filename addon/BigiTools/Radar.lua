-- BigiTools : radar de groupes.
-- Lit les canaux (Recherche de groupe, Monde, Commerce, Général, cris) et prévient quand quelqu'un cherche du monde
-- pour un donjon ou un raid dont CE perso a besoin : quêtes à faire, clé à finir, objet BiS (liste écrite par l'app
-- dans Needs.lua après chaque /reload). Une alerte, un bouton « Chuchoter » qui ouvre la fenêtre de chuchotement :
-- l'addon n'envoie jamais rien.
-- /bigitools radar off | on

local ADDON = ...
local frame = CreateFrame("Frame")
local needs, me = nil, nil
local seen = {} -- auteur + instance -> heure de la dernière alerte (pas plus d'une toutes les 5 minutes)

-- motifs « cherche du monde » (anglais et français, en minuscules)
-- comparés en mots entiers : « lf » ne doit pas trouver « wolf », ni « go » « gorge »
local LF = { "lfm", "lf1m", "lf2m", "lf3m", "lf4m", "lf", "lfg", "need", "needs", "cherche", "recherche", "il manque", "manque", "besoin", "spot", "go" }

-- abréviations qui sont aussi des mots courants (« dm me », « cod possible », « 3 stocks », « hot ») : il faut en plus un mot de groupe
local FLOU = { dm = true, cod = true, stocks = true, hot = true, terrace = true, st = true, sm = true, bd = true, downs = true, excavation = true, strat = true, tribute = true }
local GROUPE = { "lfm", "lf1m", "lf2m", "lf3m", "lf4m", "lfg", "tank", "tanks", "heal", "heals", "healer", "dps", "groupe", "group", "grp", "donjon", "dungeon", "run", "quests" }

local function esc(s) return (s:gsub("([%(%)%.%%%+%-%*%?%[%]%^%$])", "%%%1")) end
local function hasWord(text, word)
    return text:find("%f[%w']" .. esc(word) .. "%f[^%w']") ~= nil
end
local function looksLikeLF(text)
    for _, w in ipairs(LF) do if hasWord(text, w) then return true end end
    return false
end
local function parleDeGroupe(text, tag)
    if text:find("%d%s*/%s*%d") or hasWord(text, "lf " .. tag) then return true end
    for _, w in ipairs(GROUPE) do if hasWord(text, w) then return true end end
    return false
end

-- même clé que BigiTools.lua : UnitFullName -> « Prénom-Nom »
local function charKey()
    local ok, name, realm = pcall(UnitFullName, "player")
    if not ok or not name then name = UnitName("player") or "?" end
    if not realm or realm == "" then realm = (GetRealmName and GetRealmName()) or "?" end
    return name .. "-" .. realm
end

local function load()
    if type(BigiToolsNeeds) ~= "table" or type(BigiToolsNeeds.chars) ~= "table" then return end
    local key = charKey()
    needs = BigiToolsNeeds.chars[key]
    if not needs then
        for k, v in pairs(BigiToolsNeeds.chars) do if k:lower() == key:lower() then needs = v break end end
    end
    me = key
end

---------------------------------------------------------------------------
-- alerte : petit cadre en haut, bouton Chuchoter, se ferme seul au bout de 25 s
---------------------------------------------------------------------------
local alert = CreateFrame("Frame", "BigiToolsRadarAlert", UIParent, BackdropTemplateMixin and "BackdropTemplate" or nil)
alert:SetSize(420, 74)
alert:SetPoint("TOP", UIParent, "TOP", 0, -120)
alert:SetFrameStrata("HIGH")
alert:Hide()
if alert.SetBackdrop then
    alert:SetBackdrop({ bgFile = "Interface\\Tooltips\\UI-Tooltip-Background", edgeFile = "Interface\\Tooltips\\UI-Tooltip-Border", edgeSize = 14, insets = { left = 3, right = 3, top = 3, bottom = 3 } })
    alert:SetBackdropColor(0.05, 0.04, 0.02, 0.92)
    alert:SetBackdropBorderColor(1, 0.82, 0)
end
alert:SetMovable(true)
alert:EnableMouse(true)
alert:RegisterForDrag("RightButton")
alert:SetClampedToScreen(true)
local moved = false -- déplacée à la main : sa place est gardée jusqu'au /reload
alert:SetScript("OnDragStart", function(self) moved = true self:StartMoving() end)
-- à gauche de la flèche et du bouton « Cibler » s'ils occupent leur place d'origine, sinon au centre
local function Place()
    if moved then return end
    local db, g, m = BigiToolsDB or {}, BigiToolsGuideFrame, BigiToolsMarkButton
    local busy = (g and g:IsShown() and not db.guidePos) or (m and m:IsShown() and not db.markPos)
    alert:ClearAllPoints()
    alert:SetPoint("TOP", UIParent, "TOP", busy and -360 or 0, -120)
end
alert:SetScript("OnDragStop", alert.StopMovingOrSizing)
local title = alert:CreateFontString(nil, "OVERLAY", "GameFontNormal")
title:SetPoint("TOPLEFT", 10, -8)
title:SetPoint("RIGHT", -10, 0)
title:SetJustifyH("LEFT")
local body = alert:CreateFontString(nil, "OVERLAY", "GameFontHighlightSmall")
body:SetPoint("TOPLEFT", title, "BOTTOMLEFT", 0, -4)
body:SetPoint("RIGHT", -110, 0)
body:SetJustifyH("LEFT")
body:SetMaxLines(2)
local tell = CreateFrame("Button", nil, alert, "UIPanelButtonTemplate")
tell:SetSize(92, 22)
tell:SetPoint("BOTTOMRIGHT", -8, 8)
tell:SetText("Chuchoter")
local close = CreateFrame("Button", nil, alert, "UIPanelCloseButton")
close:SetPoint("TOPRIGHT", 2, 2)
close:SetScript("OnClick", function() alert:Hide() end)
local hideAt = 0
alert:SetScript("OnUpdate", function(self) if GetTime() > hideAt then self:Hide() end end)

-- un lien ne garde que son nom ; la coupe ne tombe ni dans un lien, ni au milieu d'une lettre accentuée
local function plain(s, n)
    s = s:gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|cn[^:|]*:", ""):gsub("|r", ""):gsub("|H.-|h", ""):gsub("|h", "")
    if #s > n then
        while n > 0 and (s:byte(n + 1) or 0) >= 128 and s:byte(n + 1) < 192 do n = n - 1 end
        s = s:sub(1, n)
    end
    return (s:gsub("|", "||"))
end
local function show(author, need, msg)
    title:SetText(("|cff9f7fffBigiTools|r  Groupe pour |cffffd100%s|r"):format(need.name))
    body:SetText(("|cffffffff%s|r : « %s »\n|cff9a8d6dIntérêt : %s|r"):format(author, plain(msg, 90), need.why or ""))
    tell:SetScript("OnClick", function()
        local open = (ChatFrameUtil and ChatFrameUtil.SendTell) or ChatFrame_SendTell -- ouvre la saisie, n'envoie rien
        if open and pcall(open, author) then alert:Hide() end
    end)
    hideAt = GetTime() + 25
    Place()
    alert:Show()
    if PlaySound then pcall(PlaySound, SOUNDKIT and SOUNDKIT.TELL_MESSAGE or 3081) end
    print(("|cff9f7fffBigiTools|r groupe pour |cffffd100%s|r : %s · « %s » (|cff9a8d6d%s|r)"):format(need.name, author, plain(msg, 120), need.why or ""))
end

local function onChat(msg, author)
    if not needs or #needs == 0 or type(msg) ~= "string" or type(author) ~= "string" then return end
    if BigiToolsDB and BigiToolsDB.noRadar then return end
    if IsInInstance and IsInInstance() then return end
    local plain = Ambiguate and Ambiguate(author, "none") or author
    local first, last = UnitName("player") -- « Prénom Nom » : c'est ainsi que le tchat signe
    if plain == first or last and plain == first .. " " .. last or author == me then return end
    local text = msg:lower()
    if not looksLikeLF(text) then return end
    for _, need in ipairs(needs) do
        for _, tag in ipairs(need.tags or {}) do
            if hasWord(text, tag) and (not FLOU[tag] or parleDeGroupe(text, tag)) then
                local k = plain .. "|" .. need.key
                if not seen[k] or GetTime() - seen[k] > 300 then
                    local now = GetTime()
                    for old, t in pairs(seen) do if now - t > 300 then seen[old] = nil end end
                    seen[k] = now
                    show(plain, need, msg)
                end
                return
            end
        end
    end
end

frame:RegisterEvent("PLAYER_ENTERING_WORLD")
frame:RegisterEvent("CHAT_MSG_CHANNEL")
frame:RegisterEvent("CHAT_MSG_YELL")
frame:RegisterEvent("CHAT_MSG_SAY")
frame:SetScript("OnEvent", function(_, event, msg, author)
    if event == "PLAYER_ENTERING_WORLD" then load() return end
    pcall(onChat, msg, author)
end)

BigiToolsRadar = {
    Reload = load,
    Test = function() load() if needs and needs[1] then show("Testeur", needs[1], "LFM " .. (needs[1].tags[1] or "?") .. " need all") else print("|cff9f7fffBigiTools|r radar : aucun besoin connu pour ce personnage (/reload après lancement de l'app).") end end,
    Count = function() return needs and #needs or 0 end,
}
