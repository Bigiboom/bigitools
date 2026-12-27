-- BigiTools : infobulle d'objet.
-- Au survol d'un objet (sacs, banque, HV, butin, liens du chat…), ajoute :
--   HV : valeur retenue par l'app (TSM serveur, Auctionator…) et ventes par jour sur la région ; PNJ : prix de vente au marchand
--   le conseil de l'app pour CE perso (garder et pourquoi, vendre à l'HV, vendre au PNJ), et s'il est BiS pour lui
--   qui en possède sur le compte (sacs, banque, courrier, équipé)
-- Données préparées par l'app dans ItemTips.lua, relues au /reload ou à la connexion. Lecture seule : rien n'est cliqué ni envoyé.
-- /bigitools infobulle : couper ou remettre.

local SRC = { "TSM serveur", "Auctionator", "TSM (moyenne)", "TSM région" }
local VERDICT = { g = { "Garder", 1, 0.82, 0 }, h = { "Vendre à l'HV", 0.25, 1, 0.25 }, p = { "Vendre au PNJ", 0.7, 0.7, 0.7 },
    m = { "Selon l'exemplaire", 1, 0.82, 0 } } -- un lié et un non lié, conseils différents
local PURPLE = "|cff9f7fff"

local function charKey()
    local ok, name, realm = pcall(UnitFullName, "player")
    if not ok or not name then name = UnitName("player") or "?" end
    if not realm or realm == "" then realm = (GetRealmName and GetRealmName()) or "?" end
    return name .. "-" .. realm
end

-- montant avec les icônes de pièces du jeu (le client Forever n'a pas GetCoinTextureString)
local COIN = { "|TInterface\\MoneyFrame\\UI-GoldIcon:0:0:2:0|t", "|TInterface\\MoneyFrame\\UI-SilverIcon:0:0:2:0|t", "|TInterface\\MoneyFrame\\UI-CopperIcon:0:0:2:0|t" }
local function money(c)
    if type(c) ~= "number" or c <= 0 then return nil end
    local g, sv, cu = math.floor(c / 10000), math.floor(c / 100) % 100, c % 100
    local t = {}
    if g > 0 then t[#t + 1] = g .. COIN[1] end
    if sv > 0 then t[#t + 1] = sv .. COIN[2] end
    if cu > 0 and g < 100 then t[#t + 1] = cu .. COIN[3] end
    return table.concat(t, " ")
end

local function itemID(tt, data)
    if type(data) == "table" and tonumber(data.id) then return tonumber(data.id) end
    local ok, _, link = pcall(tt.GetItem, tt)
    if ok and type(link) == "string" then return tonumber(link:match("item:(%d+)")) end
end

-- « Alpha 3 (sacs), Beta 1 (banque) » sans ce que le perso connecté a sur lui, sacs ou équipement (c'est l'objet qu'on survole)
local function elsewhere(held, myName)
    local out = {}
    for part in held:gmatch("[^,]+") do
        part = strtrim(part)
        if not (myName and part:sub(1, #myName + 1) == myName .. " " and (part:sub(#myName + 2):find("^%d+ %(sacs%)$") or part:sub(#myName + 2):find("^%d+ %(équipé%)$"))) then out[#out + 1] = part end
    end
    return #out > 0 and table.concat(out, ", ") or nil
end

-- Bloc compact, toujours à la même place et sous l'en-tête « BigiTools » (repérable parmi les autres addons) :
--   BigiTools · HV (TSM, 1,7/j) ........ 2 po 68 pa      (pas de ligne PNJ : le jeu affiche déjà le prix de vente)
--   Vendre à l'HV : 2 po 55 pa net                         (conseil pour ce perso, court)
--   BiS pré-raid, Pieds                                    (si c'est une BiS de ce perso)
--   Aussi : Alpha 1 (banque)                               (possessions ailleurs que sur soi)
-- objet déjà traité par infobulle (table à part : rien n'est écrit dans les cadres du jeu)
local done, hooked = setmetatable({}, { __mode = "k" }), setmetatable({}, { __mode = "k" })
local function Clear(tt) done[tt] = nil end
local function Add(tt, data)
    if BigiToolsDB and BigiToolsDB.noTips then return end
    local D = BigiToolsItems
    if type(D) ~= "table" then return end
    local id = itemID(tt, data)
    if not hooked[tt] and tt.HookScript then hooked[tt] = true pcall(tt.HookScript, tt, "OnTooltipCleared", Clear) end
    if not id or done[tt] == id then return end -- une seule fois par affichage
    done[tt] = id
    local key = charKey()
    local me = D.c and D.c[key] or nil
    -- Personnage encore inconnu de l'app : les prix ne servent que s'il n'y a qu'un marché, jamais ceux d'un autre serveur ou d'un autre camp.
    local seul = D.m and next(D.m)
    local prices = D.m and (me and D.m[me.m] or not me and seul and next(D.m, seul) == nil and D.m[seul]) or nil
    local p = prices and prices[id]
    local v = me and me.v and me.v[id]
    local b = me and me.b and me.b[id]
    local h = D.held and D.held[id] and elsewhere(D.held[id], me and me.n)
    if not (p or v or b or h) then return end
    -- prix affiché : la moins chère en vente (TSM, relevé toutes les heures) ; sinon la valeur retenue par l'app
    local per = p and p[3] and p[3] >= 0 and (", %s vendus/j"):format(p[3] >= 100 and tostring(math.floor(p[3] / 10)) or (tostring(p[3] / 10):gsub("%.", ","))) or ""
    local label, amount
    if p and p[4] and p[4] > 0 then
        label, amount = " |cffbbbbbbHV (" .. (p[5] or 0) .. " en vente" .. per .. "), dès|r", p[4]
    elseif p then
        label, amount = " |cffbbbbbbHV (" .. ((SRC[p[2]] or "?"):gsub("TSM serveur", "TSM")) .. per .. ")|r", p[1]
    end
    tt:AddDoubleLine(PURPLE .. "BigiTools|r" .. (label or ""), amount and money(amount) or " ", 1, 1, 1, 1, 1, 1)
    if v then
        local code, why = v:match("^(%a):?(.*)$")
        local V = VERDICT[code]
        if V then
            -- conseil court : le gain net pour l'HV, la raison pour garder, rien de plus
            local short = code == "h" and why:match("^(.-) net") or (code == "g" or code == "m") and why or nil
            if short and code ~= "m" and #short > 46 then short = short:sub(1, 44):gsub("[\194-\244][\128-\191]*$", "") .. "…" end -- jamais une lettre accentuée coupée en deux
            tt:AddLine(V[1] .. (short and short ~= "" and (" : " .. (code == "h" and (short .. " net") or short)) or ""), V[2], V[3], V[4])
        end
    end
    if b then tt:AddLine(b, 1, 0.5, 0) end
    if h then tt:AddLine("Aussi : " .. h, 0.7, 0.7, 0.7, true) end
    tt:Show()
end

-- Clients récents : TooltipDataProcessor ; sinon le crochet classique OnTooltipSetItem
if TooltipDataProcessor and TooltipDataProcessor.AddTooltipPostCall and Enum and Enum.TooltipDataType and Enum.TooltipDataType.Item then
    TooltipDataProcessor.AddTooltipPostCall(Enum.TooltipDataType.Item, function(tt, data) pcall(Add, tt, data) end)
else
    for _, tt in ipairs({ GameTooltip, ItemRefTooltip, ShoppingTooltip1, ShoppingTooltip2 }) do
        if tt and tt.HookScript then
            tt:HookScript("OnTooltipSetItem", function(self) pcall(Add, self) end)
        end
    end
end

-- /bigitools infobulle (appelé par BigiTools.lua)
BigiToolsTips = {
    Toggle = function()
        BigiToolsDB = BigiToolsDB or {}
        BigiToolsDB.noTips = not BigiToolsDB.noTips
        print(PURPLE .. "BigiTools|r infobulle d'objet : " .. (BigiToolsDB.noTips and "|cffff5555coupée|r" or "|cff55ff55activée|r"))
    end,
    Info = function()
        local D = BigiToolsItems
        if type(D) ~= "table" or not D.t then return "aucune donnée (lancer BigiTools, puis /reload)" end
        local n = 0
        for _, rows in pairs(D.m or {}) do for _ in pairs(rows) do n = n + 1 end end
        return ("%d objets avec un prix, données de l'app du %s"):format(n, date("%d/%m %H:%M", D.t))
    end,
}
