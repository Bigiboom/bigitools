-- BigiTools : infobulle d'objet.
-- Au survol d'un objet (sacs, banque, HV, butin, liens du chat…), ajoute :
--   HV : valeur retenue par l'app (TSM serveur, Auctionator…) et ventes par jour sur la région ; PNJ : prix de vente au marchand
--   le conseil de l'app pour CE perso (garder et pourquoi, vendre à l'HV, vendre au PNJ), et s'il est BiS pour lui
--   qui en possède sur le compte (sacs, banque, courrier, équipé)
-- Données préparées par l'app dans ItemTips.lua, relues au /reload ou à la connexion. Lecture seule : rien n'est cliqué ni envoyé.
-- /bigitools infobulle : couper ou remettre.

local SRC = { "TSM serveur", "Auctionator", "TSM (moyenne)", "TSM région" }
local VERDICT = { g = { "Garder", 1, 0.82, 0 }, h = { "Vendre à l'HV", 0.25, 1, 0.25 }, p = { "Vendre au PNJ", 0.7, 0.7, 0.7 } }
local PURPLE = "|cff9f7fff"

local function charKey()
    local ok, name, realm = pcall(UnitFullName, "player")
    if not ok or not name then name = UnitName("player") or "?" end
    if not realm or realm == "" then realm = (GetRealmName and GetRealmName()) or "?" end
    return name .. "-" .. realm
end

local function money(c)
    if type(c) ~= "number" or c <= 0 then return nil end
    if GetCoinTextureString then return GetCoinTextureString(c) end
    return ("%d po %d pa %d pc"):format(math.floor(c / 10000), math.floor(c / 100) % 100, c % 100)
end

local function itemID(tt, data)
    if type(data) == "table" and tonumber(data.id) then return tonumber(data.id) end
    local ok, _, link = pcall(tt.GetItem, tt)
    if ok and type(link) == "string" then return tonumber(link:match("item:(%d+)")) end
end

local function Add(tt, data)
    if BigiToolsDB and BigiToolsDB.noTips then return end
    local D = BigiToolsItems
    if type(D) ~= "table" then return end
    local id = itemID(tt, data)
    if not id or tt.__btID == id then return end -- une seule fois par affichage
    tt.__btID = id
    local me = D.c and D.c[charKey()] or nil
    local prices = D.m and (me and D.m[me.m] or select(2, next(D.m))) or nil
    local p = prices and prices[id]
    local sell = select(11, GetItemInfo(id))
    local added = false
    local function line(l, r, cr, cg, cb)
        if not added then tt:AddLine(" ") added = true end
        if r then tt:AddDoubleLine(l, r, cr or 1, cg or 0.82, cb or 0, 1, 1, 1) else tt:AddLine(l, cr or 1, cg or 0.82, cb or 0, true) end
    end
    if p then
        local per = (p[3] and p[3] >= 0) and (", %s ventes/j"):format(p[3] >= 100 and tostring(math.floor(p[3] / 10)) or tostring(p[3] / 10)) or ""
        line(PURPLE .. "HV|r |cff999999(" .. (SRC[p[2]] or "?") .. per .. ")|r", money(p[1]))
    end
    if sell and sell > 0 then line(PURPLE .. "PNJ|r", money(sell)) end
    local v = me and me.v and me.v[id]
    if v then
        local code, why = v:match("^(%a):?(.*)$")
        local V = VERDICT[code]
        if V then line(V[1] .. ((why and why ~= "") and (" |cffbbbbbb: " .. why .. "|r") or ""), nil, V[2], V[3], V[4]) end
    end
    local b = me and me.b and me.b[id]
    if b then line("|cffff8000" .. b .. "|r |cffbbbbbbpour ce perso|r", nil, 1, 0.5, 0) end
    local h = D.held and D.held[id]
    if h then line("|cffbbbbbbTu en as : " .. h .. "|r", nil, 0.75, 0.75, 0.75) end
    if added then tt:Show() end
end

local function Clear(tt) tt.__btID = nil end

-- Clients récents : TooltipDataProcessor ; sinon le crochet classique OnTooltipSetItem
if TooltipDataProcessor and TooltipDataProcessor.AddTooltipPostCall and Enum and Enum.TooltipDataType and Enum.TooltipDataType.Item then
    TooltipDataProcessor.AddTooltipPostCall(Enum.TooltipDataType.Item, function(tt, data) pcall(Add, tt, data) end)
    for _, tt in ipairs({ GameTooltip, ItemRefTooltip }) do
        if tt and tt.HookScript then tt:HookScript("OnTooltipCleared", Clear) end
    end
else
    for _, tt in ipairs({ GameTooltip, ItemRefTooltip, ShoppingTooltip1, ShoppingTooltip2 }) do
        if tt and tt.HookScript then
            tt:HookScript("OnTooltipSetItem", function(self) pcall(Add, self) end)
            tt:HookScript("OnTooltipCleared", Clear)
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
        if type(D) ~= "table" or not D.t then return "pas encore de données (ouvre l'app BigiTools puis /reload)" end
        local n = 0
        for _, rows in pairs(D.m or {}) do for _ in pairs(rows) do n = n + 1 end end
        return ("%d objets avec un prix, données de l'app du %s"):format(n, date("%d/%m %H:%M", D.t))
    end,
}
