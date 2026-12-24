-- BigiTools : prix chez les maîtres (formations de rang, recettes), relevés à l'ouverture de la fenêtre d'un maître.
-- Le jeu ne les a pas dans ses fichiers : c'est le seul moyen d'avoir les tarifs exacts de Forever. Rien n'est modifié
-- dans la fenêtre (pas de filtre changé) : on lit seulement ce qu'elle montre. L'app s'en sert pour estimer le coût d'un métier.
local function itemIdOf(link) return link and tonumber(link:match("item:(%d+)")) or nil end
local function npcIdOf(guid) return guid and tonumber(select(6, strsplit("-", guid)) or "") or nil end

-- ordre des valeurs : Forever rend (nom, état, icône, niveau, rang), l'ancien client (nom, rang, état)
local STATE = { available = true, unavailable = true, used = true, header = true }
local function Service(i)
    local ok, name, a, b, _, e = pcall(GetTrainerServiceInfo, i)
    if not ok or not name then return end
    local kind, sub = b, a
    if STATE[a] and not STATE[b] then kind, sub = a, e end
    if kind == "header" then return end
    return name, type(sub) == "string" and sub ~= "" and sub or nil, kind
end

-- relevés faits avec l'ancien ordre : l'état du sort y est rangé à la place du rang
local function Purge()
    if not BigiToolsDB or BigiToolsDB.trainerFix then return end
    for k in pairs(BigiToolsDB.trainer or {}) do
        if type(k) == "string" and (k:find("|available$") or k:find("|unavailable$") or k:find("|used$")) then BigiToolsDB.trainer[k] = nil end
    end
    for _, c in pairs(BigiToolsDB.chars or {}) do
        local s = type(c.classTrainer) == "table" and type(c.classTrainer.services) == "table" and c.classTrainer.services[1]
        if s and type(s.cat) == "number" then c.classTrainer = nil end
    end
    BigiToolsDB.trainerFix = 1
end

local function Capture()
    if not BigiToolsDB or type(GetNumTrainerServices) ~= "function" then return end
    BigiToolsDB.trainer = BigiToolsDB.trainer or {}
    local T = BigiToolsDB.trainer
    local npc = npcIdOf(UnitGUID and UnitGUID("npc"))
    local n = GetNumTrainerServices() or 0
    for i = 1, n do
        local name, sub = Service(i)
        if name then
            local cost = select(2, pcall(GetTrainerServiceCost, i))
            local link = GetTrainerServiceItemLink and select(2, pcall(GetTrainerServiceItemLink, i)) or nil
            local skill, rank = nil, nil
            if GetTrainerServiceSkillReq then local ok2, s, r = pcall(GetTrainerServiceSkillReq, i); if ok2 then skill, rank = s, r end end
            local lvl = GetTrainerServiceLevelReq and select(2, pcall(GetTrainerServiceLevelReq, i)) or nil
            local item = type(link) == "string" and itemIdOf(link) or nil
            local key = item and ("item:" .. item) or (name .. "|" .. (sub or ""))
            if type(cost) == "number" then
                T[key] = { cost = cost, name = name, sub = sub, item = item, skill = skill, skillReq = rank, level = type(lvl) == "number" and lvl or nil, npc = npc, at = time() }
            end
        end
    end
end

-- maître de classe : la liste de ses sorts (rang, niveau requis, déjà appris ou non) dans la fiche du perso. Le guide sait alors
-- s'il reste des sorts à apprendre à ce niveau, sans détour inutile chez le maître.
-- maîtres des portails, d'armes et de monte : leur liste ne remplace pas celle du maître de classe
local AUTRES = {} for _, id in ipairs({ 2485, 2489, 2492, 4165, 5957, 5958, 2704, 11865, 11866, 11867, 11868, 11869, 11870, 13084, 260080, 269699,
    3690, 4732, 4752, 4753, 4772, 4773, 7953, 265756 }) do AUTRES[id] = true end
local function CaptureClass()
    if not BigiToolsDB or not BigiToolsDB.chars then return end
    if AUTRES[npcIdOf(UnitGUID and UnitGUID("npc")) or 0] then return end
    if IsTradeskillTrainer and IsTradeskillTrainer() then return end
    if C_Trainer and C_Trainer.GetTrainerType then -- 2 et 3 : métiers et familiers
        local ok, kind = pcall(C_Trainer.GetTrainerType)
        if ok and (kind == 2 or kind == 3) then return end
    end
    local name, realm = UnitFullName("player")
    realm = realm or GetRealmName() or "?"
    local me = BigiToolsDB.chars[(name or "?") .. "-" .. realm]
    if not me then return end
    local list = {}
    for i = 1, (GetNumTrainerServices() or 0) do
        local sname, sub, category = Service(i)
        if sname then
            local lvl = GetTrainerServiceLevelReq and select(2, pcall(GetTrainerServiceLevelReq, i)) or nil
            list[#list + 1] = { name = sname, sub = sub, cat = category, level = type(lvl) == "number" and lvl or nil }
        end
    end
    local portails = true for _, s in ipairs(list) do if not (s.name:find("^Portail") or s.name:find("^Téléportation")) then portails = false break end end
    if #list > 0 and not portails then me.classTrainer = { level = UnitLevel("player"), at = time(), services = list } end
end

local ev = CreateFrame("Frame")
ev:RegisterEvent("TRAINER_SHOW")
ev:RegisterEvent("TRAINER_UPDATE")
ev:SetScript("OnEvent", function() pcall(Purge); pcall(Capture); pcall(CaptureClass) end)
