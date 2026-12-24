-- BigiTools : questions et GPS.
--   /bt <question>                                 question au Conseiller, sans screen (envoyée par la bande en direct)
-- Après une question (/bt ou dans l'app), l'app met une commande dans le presse-papiers ;
-- en jeu : Entrée, Ctrl+V, Entrée.
--   /bt va <uiMapID> <x> <y> <npcID> <a|h|o> <nom>   flèche TomTom (sinon repère natif) + bouton « Cibler » si PNJ ou monstre
--   /bt dit <texte>                                   réponse sans lieu : son début s'affiche dans le chat
--   /bt attente                                       collé avant que la réponse soit prête
--   /bt stop                                          efface le repère et le bouton
--   /bt guide                                         affiche ou cache la flèche du guide (Arrow.lua)
-- Bouton « Cibler » : clic (ou touche : Raccourcis > Addons > BigiTools) = cible exacte + crâne. Le jeu interdit de cibler
-- sans action du joueur, d'où le bouton (bouton sécurisé, macro posée hors combat). Il s'illumine quand le PNJ apparaît.

local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end
-- nombre de valeurs compté avant lecture : une valeur vide au milieu ne coupe pas la suite
local function Clean(ok, ...)
    if not ok then return end
    local n, t = select("#", ...), { ... }
    for i = 1, n do if issecret(t[i]) then t[i] = nil end end
    return unpack(t, 1, n)
end
local function R(fn, ...)
    if type(fn) ~= "function" then return end
    return Clean(pcall(fn, ...))
end
local function say(msg) print("|cff9f7fffBigiTools|r " .. msg) end

BINDING_HEADER_BIGITOOLS = "BigiTools"
_G["BINDING_NAME_CLICK BigiToolsMarkButton:LeftButton"] = "Cibler le PNJ indiqué"

local current -- { map, x, y, npc, name, tt }
local pending -- macro à poser après le combat ("" = cacher le bouton)

-- Bouton « Cibler »
local btn = CreateFrame("Button", "BigiToolsMarkButton", UIParent, "SecureActionButtonTemplate,BackdropTemplate")
btn:SetSize(230, 34)
btn:SetPoint("TOP", UIParent, "TOP", 0, -112) -- juste au-dessus de la flèche (Arrow.lua, -150)
btn:SetMovable(true)
btn:SetClampedToScreen(true)
btn:RegisterForClicks("AnyUp", "AnyDown")
btn:RegisterForDrag("RightButton")
local moving = false
btn:SetScript("OnDragStart", function(self) if not InCombatLockdown() then moving = true self:StartMoving() end end)
local function StopDrag(self) -- bouton sécurisé : lâché de force à l'entrée en combat, le jeu interdit de le faire ensuite
    if not moving or InCombatLockdown() then return end
    moving = false
    self:StopMovingOrSizing()
    local p, _, rp, x, y = self:GetPoint()
    BigiToolsDB = BigiToolsDB or {}
    BigiToolsDB.markPos = { p, rp, x, y }
end
btn:SetScript("OnDragStop", StopDrag)
if btn.SetBackdrop then
    btn:SetBackdrop({ bgFile = "Interface\\Tooltips\\UI-Tooltip-Background", edgeFile = "Interface\\Tooltips\\UI-Tooltip-Border", edgeSize = 12,
        insets = { left = 3, right = 3, top = 3, bottom = 3 } })
    btn:SetBackdropColor(0.08, 0.06, 0.03, 0.92)
    btn:SetBackdropBorderColor(0.8, 0.64, 0.3, 1)
end
local ico = btn:CreateTexture(nil, "ARTWORK")
ico:SetSize(22, 22)
ico:SetPoint("LEFT", 7, 0)
ico:SetTexture("Interface\\TargetingFrame\\UI-RaidTargetingIcon_8")
local txt = btn:CreateFontString(nil, "ARTWORK", "GameFontNormal")
txt:SetPoint("LEFT", ico, "RIGHT", 6, 0)
txt:SetPoint("RIGHT", -24, 0)
txt:SetJustifyH("LEFT")
txt:SetWordWrap(false)
local glow = btn:CreateTexture(nil, "OVERLAY")
glow:SetAllPoints()
glow:SetColorTexture(1, 0.82, 0, 0.18)
glow:Hide()
local close = CreateFrame("Button", nil, btn, "UIPanelCloseButton")
close:SetSize(22, 22)
close:SetPoint("RIGHT", -2, 0)
btn:SetScript("OnEnter", function(self)
    GameTooltip:SetOwner(self, "ANCHOR_BOTTOM")
    GameTooltip:AddLine("BigiTools : " .. (current and current.name or ""))
    GameTooltip:AddLine("Clic : cibler et marquer d'un crâne (à portée de vue).", 1, 1, 1, true)
    GameTooltip:AddLine("Clic droit maintenu : déplacer. Touche : Raccourcis > Addons > BigiTools.", 0.7, 0.7, 0.7, true)
    GameTooltip:Show()
end)
btn:SetScript("OnLeave", function() GameTooltip:Hide() end)
btn:Hide()

local function showButton(name)
    -- « /tm !8 » (syntaxe Forever, comme RXPGuides) : crâne sans le retirer s'il y est déjà (le bouton peut partir deux fois :
    -- appui et relâchement d'une touche)
    local macro = ("/cleartarget\n/targetexact %s\n/tm !8"):format(name)
    glow:Hide()
    if InCombatLockdown() then pending = macro return end -- le nom affiché reste celui que la macro vise
    txt:SetText("Cibler : " .. name)
    btn:SetAttribute("type1", "macro") -- clic gauche seulement (le droit sert à déplacer)
    btn:SetAttribute("macrotext1", macro)
    local p = BigiToolsDB and BigiToolsDB.markPos
    if p then btn:ClearAllPoints() btn:SetPoint(p[1], UIParent, p[2], p[3], p[4]) end
    btn:Show()
end
local function hideButton()
    glow:Hide()
    if InCombatLockdown() then pending = "" else btn:Hide() end
end

local function clearWaypoint(all)
    if current and current.tt and TomTom and TomTom.RemoveWaypoint then pcall(TomTom.RemoveWaypoint, TomTom, current.tt) end
    -- repère du jeu : seulement le nôtre, ou sur « /bt stop » sans repère connu (posé avant un /reload)
    if (all or (current and current.native)) and C_Map and C_Map.ClearUserWaypoint then pcall(C_Map.ClearUserWaypoint) end
end
local auto -- PNJ de l'étape du guide dont le bouton est montré
local function stop()
    clearWaypoint(not current)
    current, auto = nil, nil -- le guide remet son bouton
    hideButton()
    say("repère effacé.")
end
close:SetScript("OnClick", function() if current then stop() else hideButton() end end)

local function go(map, x, y, npc, kind, name)
    clearWaypoint()
    current, auto = { map = map, x = x, y = y, npc = npc, name = name }, nil
    local how
    if TomTom and TomTom.AddWaypoint then
        local ok, uid = pcall(TomTom.AddWaypoint, TomTom, map, x / 100, y / 100,
            { title = name, persistent = false, minimap = true, world = true, crazy = true, from = "BigiTools" })
        if ok and uid then current.tt = uid how = "flèche TomTom" end
    end
    if not how and C_Map and C_Map.SetUserWaypoint and UiMapPoint then
        local can = not C_Map.CanSetUserWaypointOnMap or R(C_Map.CanSetUserWaypointOnMap, map)
        if can and pcall(C_Map.SetUserWaypoint, UiMapPoint.CreateFromCoordinates(map, x / 100, y / 100)) then
            if C_SuperTrack and C_SuperTrack.SetSuperTrackedUserWaypoint then pcall(C_SuperTrack.SetSuperTrackedUserWaypoint, true) end
            current.native = true
            how = "repère sur la carte et la boussole"
        end
    end
    local info = C_Map and C_Map.GetMapInfo and R(C_Map.GetMapInfo, map)
    say(("|cffffd100%s|r · %s %.1f, %.1f%s"):format(name, info and info.name or ("carte " .. map), x, y,
        how and (" (" .. how .. ")") or " (aucun repère possible sur cette carte)"))
    if npc > 0 and kind ~= "o" then showButton(name) else hideButton() end
end

-- Guide en jeu (Arrow.lua) : même bouton, pour le PNJ de l'étape. Un « /bt va » en cours garde la main.
BigiToolsTarget = {
    Set = function(name) if current or auto == name then return end auto = name showButton(name) end,
    Clear = function() if not auto then return end auto = nil if not current then hideButton() end end,
}

-- La barre de nom du PNJ apparaît : bouton illuminé + message (une fois par apparition) ; fin de combat : macro en attente
local seen = {}
local function npcOf(unit)
    local guid = R(UnitGUID, unit)
    return guid and tonumber(guid:match("^%a+%-%d+%-%d+%-%d+%-%d+%-(%d+)%-")) or nil
end
local ev = CreateFrame("Frame")
ev:RegisterEvent("NAME_PLATE_UNIT_ADDED")
ev:RegisterEvent("NAME_PLATE_UNIT_REMOVED")
ev:RegisterEvent("PLAYER_TARGET_CHANGED")
ev:RegisterEvent("PLAYER_REGEN_ENABLED")
ev:RegisterEvent("PLAYER_REGEN_DISABLED")
ev:SetScript("OnEvent", function(_, e, unit)
    if e == "PLAYER_REGEN_DISABLED" then StopDrag(btn) return end
    if e == "PLAYER_REGEN_ENABLED" then
        if pending == "" then btn:Hide()
        elseif pending and (current or auto) then showButton(current and current.name or auto) end
        pending = nil
        return
    end
    if e == "NAME_PLATE_UNIT_REMOVED" then seen[unit] = nil return end
    if not current or current.npc == 0 then return end
    if e == "PLAYER_TARGET_CHANGED" then
        if npcOf("target") == current.npc then glow:Hide() end
    elseif not seen[unit] and npcOf(unit) == current.npc then
        seen[unit] = true
        glow:Show()
        say(("|cffffd100%s|r en vue : ciblage par le bouton."):format(current.name))
    end
end)

SLASH_BIGITOOLSGO1 = "/bt"
SlashCmdList.BIGITOOLSGO = function(msg)
    msg = strtrim(msg or "")
    local cmd, rest = msg:match("^(%S+)%s*(.*)$")
    cmd = cmd and cmd:lower()
    if cmd == "va" then
        local map, x, y, npc, kind, name = rest:match("^(%d+)%s+([%d%.]+)%s+([%d%.]+)%s+(%d+)%s+([aho])%s+(.+)$")
        if not map then say("format : /bt va <carte> <x> <y> <idPNJ> <a|h|o> <nom> (copié par l'app)") return end
        go(tonumber(map), tonumber(x), tonumber(y), tonumber(npc), kind, strtrim(name))
    elseif cmd == "dit" then
        say(rest)
    elseif cmd == "attente" then
        say("réponse en cours : coller à nouveau (Ctrl+V) dans quelques secondes.")
    elseif cmd == "guide" and rest == "" then
        if BigiToolsGuide then BigiToolsGuide.Toggle() end
    elseif cmd == "stop" then
        stop()
    elseif msg ~= "" then
        -- tout autre texte : une question pour le Conseiller, envoyée à l'app par la bande en direct (pas de screen)
        -- appel direct : « A and f() » ne garderait que la première valeur renvoyée (parts serait nil)
        local ok, parts = false, 0
        if BigiToolsLive and BigiToolsLive.Send then ok, parts = BigiToolsLive.Send(msg) end
        if ok then
            local secs = math.max(1, math.ceil((tonumber(parts) or 1) * 2 * 0.2)) -- chaque morceau passe deux fois, 5 images par seconde
            say(("question envoyée (environ %d s). Réponse : Entrée, Ctrl+V, Entrée."):format(secs))
        else
            say("liaison en direct coupée. Réactivation : /bigitools direct.")
        end
    else
        say("|cffffd100/bt <question>|r : question à l'app, sans capture. Réponse : Entrée, Ctrl+V, Entrée. |cffffd100/bt stop|r : effacer le repère. Bouton longue-vue : question avec capture.")
    end
end
