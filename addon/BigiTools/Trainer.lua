-- BigiTools : prix chez les maîtres (formations de rang, recettes), relevés quand tu ouvres la fenêtre d'un maître.
-- Le jeu ne les a pas dans ses fichiers : c'est le seul moyen d'avoir les tarifs exacts de Forever. Rien n'est modifié
-- dans la fenêtre (pas de filtre changé) : on lit seulement ce qu'elle montre. L'app s'en sert pour estimer le coût d'un métier.
local function itemIdOf(link) return link and tonumber(link:match("item:(%d+)")) or nil end
local function npcIdOf(guid) return guid and tonumber(select(6, strsplit("-", guid)) or "") or nil end

local function Capture()
    if not BigiToolsDB or type(GetNumTrainerServices) ~= "function" then return end
    BigiToolsDB.trainer = BigiToolsDB.trainer or {}
    local T = BigiToolsDB.trainer
    local npc = npcIdOf(UnitGUID and UnitGUID("npc"))
    local n = GetNumTrainerServices() or 0
    for i = 1, n do
        local ok, name, sub, category = pcall(GetTrainerServiceInfo, i)
        if ok and name and category ~= "header" then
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

local ev = CreateFrame("Frame")
ev:RegisterEvent("TRAINER_SHOW")
ev:RegisterEvent("TRAINER_UPDATE")
ev:SetScript("OnEvent", function() pcall(Capture) end)
