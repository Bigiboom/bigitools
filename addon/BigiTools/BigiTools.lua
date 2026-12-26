-- BigiTools : collecteur d'état du perso pour l'app BigiTools.
-- Tout est écrit dans BigiToolsDB (SavedVariables, compte entier).
-- WoW n'écrit ce fichier sur le disque qu'au /reload, à la déconnexion ou à la fermeture.
-- Règle : lecture seule. L'addon ne clique, n'ouvre et ne modifie rien dans le jeu.

local VERSION = (((C_AddOns and C_AddOns.GetAddOnMetadata) or GetAddOnMetadata or function() end)("BigiTools", "Version")) or "?"
local SCHEMA = 1
local EVENT_LOG_MAX = 3000

---------------------------------------------------------------------------
-- Lecture sûre : pcall + valeurs secrètes (le client Forever peut en renvoyer)
---------------------------------------------------------------------------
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

-- R(fn, ...) : appelle fn sans jamais planter ; valeurs secrètes -> nil
local function R(fn, ...)
    if type(fn) ~= "function" then return end
    return clean(pcall(fn, ...))
end

-- F(t, k) : lit un champ de table sans planter ; valeur secrète -> nil
local function F(t, k)
    if type(t) ~= "table" or issecret(t) then return nil end
    local v = t[k]
    if issecret(v) then return nil end
    return v
end

local function NS(name) -- namespace C_* s'il existe
    local ns = _G[name]
    return type(ns) == "table" and ns or nil
end

local function round2(v) return v and math.floor(v * 10000 + 0.5) / 100 or nil end

---------------------------------------------------------------------------
-- Base
---------------------------------------------------------------------------
local db, me, key
-- Forever : le conteneur -1 est le trousseau de clés, pas la banque (dont les onglets commencent à 6)
local KEYRING = (Enum and Enum.BagIndex and Enum.BagIndex.Keyring) or -2

local function InitDB()
    BigiToolsDB = BigiToolsDB or {}
    db = BigiToolsDB
    db.schema = SCHEMA
    db.addonVersion = VERSION
    db.chars = db.chars or {}
    local name, realm = R(UnitFullName, "player")
    realm = realm or R(GetRealmName) or "?"
    key = (name or "?") .. "-" .. realm
    BigiToolsKey = key -- nom du perso dans la base : sert au guide en jeu (Steps.lua)
    db.chars[key] = db.chars[key] or {}
    me = db.chars[key]
    me.key = key
    me.ts = me.ts or {}
    me.events = me.events or {}
    if KEYRING == -1 and type(me.bank) == "table" and me.bank[-1] then -- trousseau enregistré comme banque
        me.bank[-1] = nil
        if not next(me.bank) then me.bank, me.ts.bank = nil, nil end
    end
end

local function Stamp(section) me.ts[section] = time() end

local function LogEvent(kind, data)
    if not me then return end
    data = data or {}
    data.t = time()
    data.kind = kind
    data.level = R(UnitLevel, "player")
    data.zone = R(GetRealZoneText)
    local ev = me.events
    ev[#ev + 1] = data
    if #ev > EVENT_LOG_MAX then table.remove(ev, 1) end
end

---------------------------------------------------------------------------
-- Sections
---------------------------------------------------------------------------
local S = {}

-- Type de serveur (PvP, PvE…) : sur Forever, l'hôtel des ventes est commun à tous les serveurs du même type et de la même faction.
-- Mêmes noms que les prix d'Auctionator et de TSM.
local function Regles()
    local G, E = C_GameRules, Enum and Enum.GameRule
    if not (type(G) == "table" and E and E.PvPRuleset and RegionalUniqueNamesEnabled and R(RegionalUniqueNamesEnabled)) then return nil end
    local function a(k) return E[k] ~= nil and R(G.IsGameRuleActive, E[k]) == true end
    local pvp, rp = a("PvPRuleset"), a("RPRuleset")
    return pvp and rp and "RPPvP" or pvp and "PvP" or rp and "RP" or a("HardcoreRuleset") and "HC" or "PvE"
end

function S.identity()
    local className, classFile, classID = R(UnitClass, "player")
    local raceName, raceFile = R(UnitRace, "player")
    local gName, gRank = R(GetGuildInfo, "player")
    local _, fullRealm = R(UnitFullName, "player")
    me.name = R(UnitName, "player")
    me.guid = R(UnitGUID, "player") or me.guid -- le même après un changement de nom : l'app ne compte pas le personnage deux fois
    me.realm = (fullRealm and fullRealm ~= "") and fullRealm or R(GetRealmName)
    me.serveur = R(GetRealmName) or me.serveur -- nom employé par les messageries (WIM) ; realm porte le nom de famille sur Forever
    me.regles = Regles() or me.regles
    me.class, me.classFile, me.classID = className, classFile, classID
    me.race, me.raceFile = raceName, raceFile
    me.faction = R(UnitFactionGroup, "player")
    me.sex = R(UnitSex, "player")
    me.level = R(UnitLevel, "player")
    me.guild = gName and { name = gName, rank = gRank } or nil
    me.bind = R(GetBindLocation)
    me.locale = GetLocale()
    local xpMax = R(UnitXPMax, "player")
    if (xpMax and xpMax > 0) or (me.level or 0) >= 60 or not me.xp then -- XP max à 0 avant le 60 : valeur vide, on garde l'ancienne
        me.xp = {
            cur = R(UnitXP, "player"),
            max = xpMax,
            rested = R(GetXPExhaustion),
            restState = R(GetRestState),
        }
    end
    local money = R(GetMoney)
    if money then me.money = money end
    Stamp("identity")
end

-- Caractéristiques (feuille de perso)
function S.stats()
    local st = {
        health = R(UnitHealthMax, "player"),
        power = R(UnitPowerMax, "player"),
        powerType = select(2, R(UnitPowerType, "player")),
        armor = select(2, R(UnitArmor, "player")),
        attackPower = R(UnitAttackPower, "player"),
        rangedAttackPower = R(UnitRangedAttackPower, "player"),
        crit = R(GetCritChance),
        rangedCrit = R(GetRangedCritChance),
        hit = R(GetHitModifier),
        spellHit = R(GetSpellHitModifier),
        dodge = R(GetDodgeChance),
        parry = R(GetParryChance),
        block = R(GetBlockChance),
        healing = R(GetSpellBonusHealing),
        attributes = {}, resistances = {}, spellPower = {}, spellCrit = {},
    }
    local base, regenCombat = R(GetManaRegen)
    st.manaRegen, st.manaRegenCombat = base, regenCombat
    local ATTR = { "Force", "Agilité", "Endurance", "Intelligence", "Esprit" }
    for i = 1, 5 do
        local b, total = R(UnitStat, "player", i)
        st.attributes[ATTR[i]] = total or b
    end
    local RES = { [2] = "Feu", [3] = "Nature", [4] = "Givre", [5] = "Ombre", [6] = "Arcane" }
    local SCHOOL = { [2] = "Sacré", [3] = "Feu", [4] = "Nature", [5] = "Givre", [6] = "Ombre", [7] = "Arcane" }
    for i, n in pairs(RES) do st.resistances[n] = select(2, R(UnitResistance, "player", i)) end
    for i, n in pairs(SCHOOL) do
        st.spellPower[n] = R(GetSpellBonusDamage, i)
        st.spellCrit[n] = R(GetSpellCritChance, i)
    end
    me.stats = st
    Stamp("stats")
end

function S.position()
    local p = {
        zone = R(GetRealZoneText),
        subzone = R(GetSubZoneText),
        resting = R(IsResting),
    }
    local inInstance, instanceType = R(IsInInstance)
    p.inInstance, p.instanceType = inInstance, instanceType
    local M = NS("C_Map")
    if M then
        local mapID = R(M.GetBestMapForUnit, "player")
        p.mapID = mapID
        if mapID then
            p.mapName = F(R(M.GetMapInfo, mapID), "name")
            local pos = R(M.GetPlayerMapPosition, mapID, "player")
            if pos and pos.GetXY then
                local x, y = R(pos.GetXY, pos)
                p.x, p.y = round2(x), round2(y)
            end
        end
    end
    me.position = p
    Stamp("position")
end

function S.equipment()
    local eq, dura = {}, {}
    for slot = 0, 19 do
        local link = R(GetInventoryItemLink, "player", slot)
        if link then eq[slot] = link end
        local cur, max = R(GetInventoryItemDurability, slot)
        if cur and max then dura[slot] = { cur, max } end
    end
    me.equipment = eq
    me.durability = dura
    Stamp("equipment")
end

local function ReadContainer(bag)
    local CC = NS("C_Container")
    local n = CC and R(CC.GetContainerNumSlots, bag) or R(GetContainerNumSlots, bag)
    if not n or n == 0 then return nil end
    local items = {}
    for slot = 1, n do
        local link, count, id, bound
        if CC then
            local info = R(CC.GetContainerItemInfo, bag, slot)
            link, count, id, bound = F(info, "hyperlink"), F(info, "stackCount"), F(info, "itemID"), F(info, "isBound")
        end
        if link then items[#items + 1] = { slot = slot, link = link, count = count or 1, id = id, bound = bound == true or nil } end
    end
    local bagLink
    if bag > 0 and CC and CC.ContainerIDToInventoryID then
        local inv = R(CC.ContainerIDToInventoryID, bag)
        if inv then bagLink = R(GetInventoryItemLink, "player", inv) end
    end
    return { size = n, bag = bagLink, items = items }
end

-- Sac de composants : emplacement 5 du client Forever (Enum.BagIndex.ReagentBag). Les sacs de banque viennent après.
-- Avant la 0.4.1, la banque commençait à 5 : le sac de composants était rangé à tort dans la banque.
local REAGENT_BAG = (Enum and Enum.BagIndex and Enum.BagIndex.ReagentBag) or ((NUM_BAG_SLOTS or 4) + 1)
local HAS_REAGENT_BAG = (NUM_REAGENTBAG_SLOTS or 1) > 0

function S.bags()
    local bags = {}
    for bag = 0, (NUM_BAG_SLOTS or 4) do
        bags[bag] = ReadContainer(bag)
    end
    if HAS_REAGENT_BAG then bags[REAGENT_BAG] = ReadContainer(REAGENT_BAG) end
    bags[-2] = ReadContainer(KEYRING) -- trousseau de clés, s'il existe (toujours rangé en -2 pour l'app)
    me.bags = bags
    Stamp("bags")
end

local bankOpen, bankClosing = false, false
function S.bank()
    if not bankOpen then return end
    local bank = {}
    if KEYRING ~= -1 then bank[-1] = ReadContainer(-1) end
    local first = (HAS_REAGENT_BAG and REAGENT_BAG or (NUM_BAG_SLOTS or 4)) + 1
    -- Jusqu'au dernier emplacement possible (CharacterBankTab_9 = 14) : un emplacement vide renvoie nil
    local last = math.max(first + (NUM_BANKBAGSLOTS or 7) - 1, (Enum and Enum.BagIndex and Enum.BagIndex.CharacterBankTab_9) or 0)
    for bag = first, last do
        bank[bag] = ReadContainer(bag)
    end
    if not next(bank) then return end -- onglets pas encore reçus
    if bankClosing and me.bank then -- fenêtre en fermeture : le jeu peut déjà rendre des cases vides
        local any = false
        for _, b in pairs(bank) do if #b.items > 0 then any = true end end
        if not any then return end
    end
    me.bank = bank
    Stamp("bank")
end

local mailOpen = false
function S.mail()
    if not mailOpen or type(GetInboxNumItems) ~= "function" then return end
    local n = R(GetInboxNumItems) or 0
    local list = {}
    local maxAtt = ATTACHMENTS_MAX_RECEIVE or 16
    for i = 1, n do
        local _, _, sender, subject, money, cod, daysLeft, itemCount, wasRead, _, _, _, isGM = R(GetInboxHeaderInfo, i)
        local m = { sender = sender, subject = subject, money = money, cod = cod,
            daysLeft = daysLeft and math.floor(daysLeft * 10) / 10, read = wasRead, gm = isGM, items = {} }
        if itemCount and itemCount > 0 then
            for a = 1, maxAtt do
                local link = R(GetInboxItemLink, i, a)
                if link then
                    local _, _, _, count = R(GetInboxItem, i, a)
                    m.items[#m.items + 1] = { link = link, count = count or 1 }
                end
            end
        end
        list[#list + 1] = m
    end
    me.mail = list
    Stamp("mail")
end

local function Objectives(QL, qid)
    local out, objs = {}, R(QL.GetQuestObjectives, qid)
    for _, o in ipairs(type(objs) == "table" and objs or {}) do
        out[#out + 1] = { text = F(o, "text"), type = F(o, "type"), done = F(o, "finished"), have = F(o, "numFulfilled"), need = F(o, "numRequired") }
    end
    return out
end

function S.quests()
    local QL = NS("C_QuestLog")
    local list, collapsed = {}, {}
    local header
    local n = QL and R(QL.GetNumQuestLogEntries)
    if n then
        for i = 1, n do
            local info = R(QL.GetInfo, i)
            if info then
                if F(info, "isHeader") then
                    header = F(info, "title")
                    if F(info, "isCollapsed") then collapsed[#collapsed + 1] = header end
                elseif not F(info, "isHidden") then
                    local qid = F(info, "questID")
                    local q = { id = qid, title = F(info, "title"), level = F(info, "level"),
                        group = F(info, "suggestedGroup"), header = header, objectives = {} }
                    if qid then
                        q.complete = R(QL.IsComplete, qid)
                        q.failed = R(QL.IsFailed, qid)
                        q.objectives = Objectives(QL, qid)
                    end
                    list[#list + 1] = q
                end
            end
        end
        -- titre replié : le jeu ne liste plus ses quêtes ; celles déjà connues et toujours en cours sont gardées, état relu
        if #collapsed > 0 and type(QL.IsOnQuest) == "function" then
            local have = {}
            for _, q in ipairs(list) do if q.id then have[q.id] = true end end
            for _, q in ipairs(type(me.quests) == "table" and me.quests or {}) do
                if q.id and not have[q.id] and R(QL.IsOnQuest, q.id) == true then
                    q.complete, q.failed, q.objectives = R(QL.IsComplete, q.id), R(QL.IsFailed, q.id), Objectives(QL, q.id)
                    list[#list + 1] = q
                end
            end
        end
    elseif type(GetNumQuestLogEntries) == "function" and type(GetQuestLogTitle) == "function" then
        n = R(GetNumQuestLogEntries) or 0
        for i = 1, n do
            local title, level, group, isHeader, isCollapsed, isComplete, _, qid = R(GetQuestLogTitle, i)
            if isHeader then
                header = title
                if isCollapsed then collapsed[#collapsed + 1] = title end
            elseif title then
                local q = { id = qid, title = title, level = level, group = group, header = header,
                    complete = (isComplete == 1), failed = (isComplete == -1), objectives = {} }
                for j = 1, (R(GetNumQuestLeaderBoards, i) or 0) do
                    local text, typ, done = R(GetQuestLogLeaderBoard, j, i)
                    q.objectives[#q.objectives + 1] = { text = text, type = typ, done = done }
                end
                list[#list + 1] = q
            end
        end
    else
        return
    end
    me.quests = list
    me.questsCollapsedHeaders = collapsed -- quêtes cachées sous ces titres repliés
    Stamp("quests")
end

function S.completed()
    local QL = NS("C_QuestLog")
    local ids = QL and R(QL.GetAllCompletedQuestIDs)
    if type(ids) ~= "table" and type(GetQuestsCompleted) == "function" then
        local t = R(GetQuestsCompleted)
        if type(t) == "table" then
            ids = {}
            for id in pairs(t) do ids[#ids + 1] = id end
        end
    end
    if type(ids) ~= "table" then return end
    table.sort(ids)
    me.completedQuests = ids
    Stamp("completed")
end

-- titre replié : ses lignes ne sont plus listées par le jeu, les dernières valeurs connues sont gardées
local function KeepMissing(list, old, folded)
    if not folded or type(old) ~= "table" then return end
    local have = {}
    for _, e in ipairs(list) do have[e.id or e.name or 0] = true end
    for _, e in ipairs(old) do
        local k = e.id or e.name
        if k and not have[k] then list[#list + 1] = e end
    end
end
local function Folded(d) return F(d, "isCollapsed") == true or F(d, "isExpanded") == false end

function S.reputations()
    local REP = NS("C_Reputation")
    local list, folded = {}, false
    local n = REP and R(REP.GetNumFactions)
    if n then
        local header
        for i = 1, n do
            local d = R(REP.GetFactionDataByIndex, i)
            if d then
                if F(d, "isHeader") and Folded(d) then folded = true end
                if F(d, "isHeader") and not F(d, "isHeaderWithRep") then
                    header = F(d, "name")
                else
                    list[#list + 1] = { id = F(d, "factionID"), name = F(d, "name"), header = header,
                        reaction = F(d, "reaction"), value = F(d, "currentStanding"),
                        min = F(d, "currentReactionThreshold"), max = F(d, "nextReactionThreshold"),
                        atWar = F(d, "atWarWith") }
                end
            end
        end
    elseif type(GetNumFactions) == "function" then
        local header
        for i = 1, (R(GetNumFactions) or 0) do
            local name, _, standingID, barMin, barMax, barValue, atWar, _, isHeader, isCollapsed, hasRep, _, _, factionID = R(GetFactionInfo, i)
            if isHeader and isCollapsed then folded = true end
            if isHeader and not hasRep then header = name
            elseif name then
                list[#list + 1] = { id = factionID, name = name, header = header, reaction = standingID,
                    value = barValue, min = barMin, max = barMax, atWar = atWar }
            end
        end
    else
        return
    end
    KeepMissing(list, me.reputations, folded)
    me.reputations = list
    Stamp("reputations")
end

function S.skills()
    local SK = NS("C_SkillInfo")
    local list, folded = {}, false
    local n = SK and R(SK.GetNumSkillLines)
    if n then
        local header
        for i = 1, n do
            local d = R(SK.GetSkillLineInfo, i)
            if d then
                if F(d, "isHeader") then header = F(d, "name") if Folded(d) then folded = true end
                else
                    list[#list + 1] = { id = F(d, "skillID"), name = F(d, "name"), header = header,
                        rank = F(d, "rank"), max = F(d, "maxRank"), bonus = F(d, "modifier") }
                end
            end
        end
    elseif type(GetNumSkillLines) == "function" then
        local header
        for i = 1, (R(GetNumSkillLines) or 0) do
            local name, isHeader, isExpanded, rank, _, modifier, maxRank = R(GetSkillLineInfo, i)
            if isHeader then header = name if not isExpanded then folded = true end
            elseif name then
                list[#list + 1] = { name = name, header = header, rank = rank, max = maxRank, bonus = modifier }
            end
        end
    else
        return
    end
    KeepMissing(list, me.skills, folded)
    me.skills = list
    Stamp("skills")
end

-- Talents : arbre « traits » (Forever) puis onglets classiques en secours
local function ReadTraitTalents()
    local CT, TR = NS("C_ClassTalents"), NS("C_Traits")
    if not CT or not TR then return end
    local configID = R(CT.GetActiveConfigID)
    if not configID then return end
    local treeIDs = F(R(TR.GetConfigInfo, configID), "treeIDs")
    local treeID = treeIDs and treeIDs[1]
    if not treeID then return end
    local nodeIDs = R(TR.GetTreeNodes, treeID)
    if type(nodeIDs) ~= "table" then return end

    local out = { source = "traits", treeID = treeID, groups = {}, nodes = {} }
    local groupName = {}
    local groups = R(TR.GetGroupDisplayInfoByTreeID, treeID)
    if type(groups) == "table" then
        for _, g in ipairs(groups) do
            local gid = F(g, "groupID")
            if gid then
                groupName[gid] = F(g, "displayName")
                out.groups[#out.groups + 1] = { id = gid, name = F(g, "displayName"), order = F(g, "orderIndex") }
            end
        end
    end
    local currencies = R(TR.GetTreeCurrencyInfo, configID, treeID, false)
    if type(currencies) == "table" and currencies[1] then
        out.free = F(currencies[1], "quantity")
        out.spentTotal = F(currencies[1], "spent")
    end
    for _, nodeID in ipairs(nodeIDs) do
        local info = R(TR.GetNodeInfo, configID, nodeID)
        local maxRanks = F(info, "maxRanks")
        if maxRanks and maxRanks > 0 and F(info, "isVisible") ~= false then
            local rank = F(info, "ranksPurchased")
            local gid
            local gids = F(info, "groupIDs")
            if type(gids) == "table" then
                for _, x in ipairs(gids) do if groupName[x] ~= nil then gid = x break end end
            end
            local entryID = F(F(info, "activeEntry"), "entryID")
            if not entryID then
                local entries = F(info, "entryIDs")
                entryID = type(entries) == "table" and entries[1] or nil
            end
            local spellID, name
            if entryID then
                local defID = F(R(TR.GetEntryInfo, configID, entryID), "definitionID")
                local def = defID and R(TR.GetDefinitionInfo, defID)
                spellID = F(def, "spellID")
                name = F(def, "overrideName")
            end
            if (not name or name == "") and spellID then
                local SP = NS("C_Spell")
                name = SP and R(SP.GetSpellName, spellID) or R(GetSpellInfo, spellID)
            end
            out.nodes[#out.nodes + 1] = { id = nodeID, group = gid, rank = rank, max = maxRanks,
                spellID = spellID, name = name, x = F(info, "posX"), y = F(info, "posY") }
        end
    end
    if #out.nodes == 0 then return end
    return out
end

local function ReadTabTalents()
    if type(GetNumTalentTabs) ~= "function" or type(GetTalentInfo) ~= "function" then return end
    local tabs = R(GetNumTalentTabs)
    if not tabs or tabs < 1 then return end
    local out = { source = "tabs", groups = {}, nodes = {} }
    for tab = 1, tabs do
        local a, b = R(GetTalentTabInfo, tab)
        out.groups[#out.groups + 1] = { id = tab, name = (type(a) == "string" and a) or b, order = tab }
        for i = 1, (R(GetNumTalents, tab) or 0) do
            local name, _, tier, column, rank, maxRank = R(GetTalentInfo, tab, i)
            if name and maxRank and maxRank > 0 then
                out.nodes[#out.nodes + 1] = { id = tab * 1000 + i, group = tab, rank = rank, max = maxRank,
                    name = name, x = column, y = tier }
            end
        end
    end
    out.free = R(UnitCharacterPoints, "player")
    if #out.nodes == 0 then return end
    return out
end

function S.talents()
    local t = ReadTraitTalents() or ReadTabTalents()
    if not t then return end
    me.talents = t
    Stamp("talents")
end

-- Points de vol découverts (pour les itinéraires de l'app). Relevés SEULEMENT quand la carte d'un maître de vol est ouverte :
-- hors de là, le client donne tous les points de vol de la carte comme « découverts » (même à un perso de niveau 1).
-- C_TaxiMap.GetAllTaxiNodes(carte du vol) : état 0 = ici, 1 = accessible (connu), 2 = inaccessible (pas connu).
-- La carte ouverte liste tous les vols connus de ce continent : elle remplace la liste de ce continent (me.taxiMaps[carte]).
-- Ancienne fenêtre de vol (sans C_TaxiMap) : noms des points connus (me.taxiNames), retrouvés par l'app.
local taxiOpen = false
function S.taxi()
    me.taxi = nil -- ancien relevé, faux (tous les points de la carte) : l'app l'ignore, on le retire
    if not taxiOpen then return end
    local got = false
    local TM = NS("C_TaxiMap")
    local mapID = R(GetTaxiMapID)
    if TM and TM.GetAllTaxiNodes and mapID then
        local list = R(TM.GetAllTaxiNodes, mapID)
        if type(list) == "table" then
            local E = Enum and Enum.FlightPathState
            local cur, reach = E and E.Current or 0, E and E.Reachable or 1
            local ids = {}
            for _, n in ipairs(list) do
                local id, st = F(n, "nodeID"), F(n, "state")
                if id and (st == cur or st == reach) then ids[#ids + 1] = id end
            end
            if #ids > 0 then
                table.sort(ids)
                me.taxiMaps = type(me.taxiMaps) == "table" and me.taxiMaps or {}
                me.taxiMaps[tostring(mapID)] = ids
                got = true
            end
        end
    end
    if not got and type(NumTaxiNodes) == "function" and type(TaxiNodeGetType) == "function" then
        local names = type(me.taxiNames) == "table" and me.taxiNames or {}
        local have = {}
        for _, n in ipairs(names) do have[n] = true end
        for i = 1, (R(NumTaxiNodes) or 0) do
            local t, n = R(TaxiNodeGetType, i), R(TaxiNodeName, i)
            if n and (t == "CURRENT" or t == "REACHABLE") and not have[n] then names[#names + 1] = n have[n] = true got = true end
        end
        me.taxiNames = names
    end
    if got then Stamp("taxi") end
end

function S.spells()
    local SB = NS("C_SpellBook")
    if not SB then return end
    local bank = (Enum and Enum.SpellBookSpellBank and Enum.SpellBookSpellBank.Player) or 0
    local list = {}
    for line = 1, (R(SB.GetNumSpellBookSkillLines) or 0) do
        local li = R(SB.GetSpellBookSkillLineInfo, line)
        local offset, count = F(li, "itemIndexOffset"), F(li, "numSpellBookItems")
        if offset and count and not F(li, "shouldHide") then
            for idx = offset + 1, offset + count do
                local it = R(SB.GetSpellBookItemInfo, idx, bank)
                local spellID = F(it, "spellID")
                if spellID and not F(it, "isOffSpec") then
                    list[#list + 1] = { id = spellID, name = F(it, "name"), rank = F(it, "subName"),
                        passive = F(it, "isPassive") or nil, line = F(li, "name") }
                end
            end
        end
    end
    if #list == 0 then return end
    me.spells = list
    Stamp("spells")
end

-- Métiers : lisibles seulement quand la fenêtre du métier est ouverte
local function ReadTradeSkill()
    if type(GetNumTradeSkills) ~= "function" then return end
    local profName, rank, maxRank = R(GetTradeSkillLine)
    if not profName or profName == "" or profName == "UNKNOWN" then return end
    local recipes = {}
    for i = 1, (R(GetNumTradeSkills) or 0) do
        local name, kind = R(GetTradeSkillInfo, i)
        if name and kind ~= "header" and kind ~= "subheader" then
            recipes[#recipes + 1] = { name = name, item = R(GetTradeSkillItemLink, i),
                recipe = R(GetTradeSkillRecipeLink, i), difficulty = kind }
        end
    end
    return profName, { rank = rank, max = maxRank, recipes = recipes, t = time() }
end

local function ReadCraft() -- ancien système « Craft » (Enchantement, Dressage)
    if type(GetNumCrafts) ~= "function" or type(GetCraftDisplaySkillLine) ~= "function" then return end
    local profName, rank, maxRank = R(GetCraftDisplaySkillLine)
    if not profName or profName == "" then return end
    local recipes = {}
    for i = 1, (R(GetNumCrafts) or 0) do
        local name, _, kind = R(GetCraftInfo, i)
        if name and kind ~= "header" then
            recipes[#recipes + 1] = { name = name, item = R(GetCraftItemLink, i),
                recipe = R(GetCraftRecipeLink, i), difficulty = kind }
        end
    end
    return profName, { rank = rank, max = maxRank, recipes = recipes, t = time() }
end

-- Système de métiers moderne (Forever) : C_TradeSkillUI
local function ReadModernTradeSkill()
    local TS = NS("C_TradeSkillUI")
    if not TS then return end
    local prof = R(TS.GetChildProfessionInfo)
    if not F(prof, "professionName") or F(prof, "professionName") == "" then prof = R(TS.GetBaseProfessionInfo) end
    local profName = F(prof, "professionName")
    if not profName or profName == "" then return end
    local ids = R(TS.GetAllRecipeIDs)
    local source = "all"
    if type(ids) ~= "table" then ids = R(TS.GetFilteredRecipeIDs) source = "filtered" end
    if type(ids) ~= "table" then return end
    local recipes = {}
    for _, rid in ipairs(ids) do
        local info = R(TS.GetRecipeInfo, rid)
        if info and F(info, "learned") then
            local out = R(TS.GetRecipeOutputItemData, rid)
            recipes[#recipes + 1] = { id = rid, name = F(info, "name"), recipe = F(info, "hyperlink"),
                item = F(out, "hyperlink"), itemID = F(out, "itemID"),
                difficulty = F(info, "relativeDifficulty"), skillUps = F(info, "numSkillUps") }
        end
    end
    return profName, { rank = F(prof, "skillLevel"), max = F(prof, "maxSkillLevel"),
        recipes = recipes, listSource = source, t = time() }
end

-- métier d'un autre joueur (lien, guilde) ou d'un PNJ : à ne pas ranger dans la fiche de ce personnage
local function OtherCrafter()
    if R(IsTradeSkillLinked) then return true end
    local TS = NS("C_TradeSkillUI")
    for _, fn in ipairs({ "IsTradeSkillLinked", "IsTradeSkillGuild", "IsTradeSkillGuildMember", "IsNPCCrafting" }) do
        if TS and R(TS[fn]) then return true end
    end
    return false
end

local tradeOpen, craftOpen = false, false
function S.professions()
    me.professions = me.professions or {}
    if OtherCrafter() then return end
    local changed = false
    if tradeOpen then
        local name, data = ReadTradeSkill()
        if not name then name, data = ReadModernTradeSkill() end
        if name and #data.recipes > 0 then me.professions[name] = data changed = true end
    end
    if craftOpen then
        local name, data = ReadCraft()
        if name and #data.recipes > 0 then me.professions[name] = data changed = true end
    end
    if changed then Stamp("professions") end
end

---------------------------------------------------------------------------
-- Planification : regroupe les mises à jour, rien en combat
---------------------------------------------------------------------------
local dirty = {}
local pending = false

local leaving = false -- déconnexion ou écran de chargement : le jeu renvoie des valeurs vides (or 0, XP 0)
local function Flush()
    pending = false
    if leaving then return end
    if InCombatLockdown() then return end -- repris à PLAYER_REGEN_ENABLED
    for section in pairs(dirty) do
        local fn = S[section]
        if fn then
            local ok, err = pcall(fn)
            if not ok then
                db.errors = db.errors or {}
                db.errors[section] = { t = time(), err = tostring(err) }
            end
        end
        dirty[section] = nil
    end
    me.updated = time()
end

local function Mark(...)
    for i = 1, select("#", ...) do dirty[select(i, ...)] = true end
    if not pending then
        pending = true
        C_Timer.After(1.5, Flush)
    end
end

---------------------------------------------------------------------------
-- Copie des quêtes de l'addon Dungeon Journal (ForeverDungeonJournal, par Exehn), s'il est installé :
-- l'app s'en sert pour les quêtes de donjon et de raid (onglet Accès, Journal > Donjons). Une fois par session.
---------------------------------------------------------------------------
local journalCopied = false
local function CopyJournal()
    if journalCopied then return end
    journalCopied = true
    local J = _G.ForeverDungeonJournal_NS
    if type(J) ~= "table" or type(J.DB) ~= "table" then db.journal = nil; return end
    local pages = {}
    for name, p in pairs(J.DB) do
        if type(name) == "string" and type(p) == "table" and (type(p.quests) == "table" or type(p.bosses) == "table") then
            local q = {}
            for _, x in ipairs(type(p.quests) == "table" and p.quests or {}) do
                local id = type(x) == "table" and tonumber(x.id)
                if id then
                    q[#q + 1] = { id, type(x.faction) == "string" and x.faction or nil, tonumber(x.level), tonumber(x.requires),
                        type(x.name) == "string" and x.name or nil }
                end
            end
            local b = {}
            if type(p.bosses) == "table" then
                for _, bo in ipairs(p.bosses) do
                    if type(bo) == "table" and type(bo.name) == "string" then
                        local l = {}
                        if type(bo.loot) == "table" then
                            for _, it in ipairs(bo.loot) do
                                local id = type(it) == "table" and tonumber(it[1] or it.id or it.itemID) or tonumber(it)
                                if id then l[#l + 1] = id end
                            end
                        end
                        b[#b + 1] = { n = bo.name, npc = tonumber(bo.npcID), l = l }
                    end
                end
            end
            if #q > 0 or #b > 0 then pages[name] = { lv = type(p.level) == "string" and p.level or nil, q = q, b = b } end
        end
    end
    local chains = {}
    if type(J.QUEST_PREREQ_CHAINS) == "table" then
        for qid, list in pairs(J.QUEST_PREREQ_CHAINS) do
            if tonumber(qid) and type(list) == "table" then
                local ids = {}
                for _, st in ipairs(list) do
                    if type(st) == "table" and tonumber(st.id) then ids[#ids + 1] = tonumber(st.id) end
                end
                if #ids > 0 then chains[tonumber(qid)] = ids end
            end
        end
    end
    local meta = (C_AddOns and C_AddOns.GetAddOnMetadata) or GetAddOnMetadata
    db.journal = { v = meta and meta("ForeverDungeonJournal", "Version") or nil, t = time(), pages = pages, chains = chains }
end

---------------------------------------------------------------------------
-- Journaux du jeu (Logs\WoWCombatLog, Logs\WoWChatLog) : activés à chaque connexion pour les bilans de
-- session de l'app (combat, butin, MP rangés par perso). Le jeu ne les écrit qu'à sa fermeture.
-- /bigitools journaux off pour ne plus les activer.
---------------------------------------------------------------------------
local logsDone = false
local function EnableLogs()
    if db.noLogs or logsDone then return end
    logsDone = true
    if type(LoggingCombat) == "function" and not LoggingCombat() then pcall(LoggingCombat, true) end
    if type(LoggingChat) == "function" and not LoggingChat() then pcall(LoggingChat, true) end
end

---------------------------------------------------------------------------
-- Verrous d'instance (raids et donjons de la semaine) et recharges de métier (transmutations, tissu lunaire…)
-- pour le tableau de bord du compte dans l'app. Heures converties en heure réelle (time()).
---------------------------------------------------------------------------
function S.lockouts()
    local n = R(GetNumSavedInstances) or 0
    local out = {}
    for i = 1, n do
        local name, id, reset, _, locked, extended, _, isRaid, maxPlayers, diffName, numEnc, encProg = R(GetSavedInstanceInfo, i)
        if name and (locked or extended) then
            out[#out + 1] = { name = name, id = id, resetAt = reset and (time() + reset) or nil, raid = isRaid and true or nil,
                size = maxPlayers, diff = diffName, done = encProg, total = numEnc }
        end
    end
    me.lockouts = out
    Stamp("lockouts")
end

local function SpellCD(id)
    local CS = NS("C_Spell")
    if CS and type(CS.GetSpellCooldown) == "function" then
        local info = R(CS.GetSpellCooldown, id)
        if type(info) == "table" then return F(info, "startTime"), F(info, "duration") end
    end
    return R(GetSpellCooldown, id)
end

-- recettes à recharge : celles qu'on a déjà vues en recharge sont gardées (db.cdSeen), pour savoir aussi quand elles sont prêtes
function S.cooldowns()
    db.cdSeen = db.cdSeen or {}
    local out, now = {}, R(GetTime) or 0
    for prof, p in pairs(me.professions or {}) do
        for _, r in ipairs(p.recipes or {}) do
            local id = tonumber(r.id)
            if id then
                local start, dur = SpellCD(id)
                if type(dur) == "number" and dur > 30 then db.cdSeen[id] = true end
                if db.cdSeen[id] then
                    local left = (type(start) == "number" and type(dur) == "number" and dur > 30) and (start + dur - now) or 0
                    out[#out + 1] = { id = id, name = r.name, prof = prof, readyAt = left > 0 and (time() + math.floor(left)) or 0 }
                end
            end
        end
    end
    me.cooldowns = out
    Stamp("cooldowns")
end

local ALL = { "identity", "position", "equipment", "bags", "quests", "completed",
    "reputations", "skills", "talents", "spells", "stats", "taxi", "lockouts", "cooldowns" }

---------------------------------------------------------------------------
-- Événements
---------------------------------------------------------------------------
local function CloseBank()
    if not bankOpen then return end
    bankClosing = true
    pcall(Flush)
    bankOpen, bankClosing = false, false
end
-- /reload ou changement de monde juste après une action, ou en combat : ce qui attendait est relevé maintenant, sinon il manquerait
-- jusqu'au /reload suivant. À la déconnexion, le jeu a déjà tout vidé (sac à dos à 0 place) : l'état précédent est gardé.
local function FlushLeaving()
    if leaving or not me or not next(dirty) then return end
    local CC = NS("C_Container")
    if (CC and R(CC.GetContainerNumSlots, 0) or 0) == 0 then return end
    for _, section in ipairs({ "identity", "bags", "quests", "completed", "equipment", "skills" }) do
        if dirty[section] then
            pcall(S[section])
            dirty[section] = nil
            me.updated = time()
        end
    end
end
local reminderShown, ShowReminder -- définis plus bas, appelés à l'entrée en jeu
local ON = {
    PLAYER_LEAVING_WORLD = function() pcall(FlushLeaving) leaving = true end,
    PLAYER_ENTERING_WORLD = function(_, reload)
        leaving = false
        C_Timer.After(3, function() Mark(unpack(ALL)) end)
        C_Timer.After(12, function() pcall(CopyJournal) end)
        C_Timer.After(4, function() pcall(EnableLogs) end)
        if RequestRaidInfo then pcall(RequestRaidInfo) end -- la réponse arrive par UPDATE_INSTANCE_INFO
        if not reminderShown then
            reminderShown = true
            -- à la connexion seulement : un /reload en plein combat ne la fait pas revenir
            if not reload then C_Timer.After(8, function() pcall(ShowReminder) end) end
        end
    end,
    PLAYER_REGEN_ENABLED = function() if next(dirty) then Mark() end end,
    PLAYER_LEVEL_UP = function(level)
        LogEvent("levelup", { newLevel = level })
        Mark("identity", "talents", "spells", "stats")
    end,
    PLAYER_XP_UPDATE = function() Mark("identity") end,
    UPDATE_EXHAUSTION = function() Mark("identity") end,
    PLAYER_MONEY = function() Mark("identity") end,
    PLAYER_GUILD_UPDATE = function() Mark("identity") end,
    ZONE_CHANGED_NEW_AREA = function() Mark("position") end,
    ZONE_CHANGED = function() Mark("position") end,
    TAXIMAP_OPENED = function() taxiOpen = true pcall(S.taxi) taxiOpen = false Mark("identity") end, -- relevé tout de suite, carte ouverte
    PLAYER_EQUIPMENT_CHANGED = function() Mark("equipment", "stats") end,
    UNIT_STATS = function(u) if u == "player" then Mark("stats") end end,
    UNIT_RESISTANCES = function(u) if u == "player" then Mark("stats") end end,
    UNIT_ATTACK_POWER = function(u) if u == "player" then Mark("stats") end end,
    UNIT_MAXHEALTH = function(u) if u == "player" then Mark("stats") end end,
    PLAYER_DAMAGE_DONE_MODS = function() Mark("stats") end,
    COMBAT_RATING_UPDATE = function() Mark("stats") end,
    UPDATE_INVENTORY_DURABILITY = function() Mark("equipment") end,
    BAG_UPDATE_DELAYED = function() Mark("bags") if bankOpen then Mark("bank") end end,
    BANKFRAME_OPENED = function() bankOpen = true Mark("bank") end,
    BANKFRAME_CLOSED = function() CloseBank() end,
    PLAYERBANKSLOTS_CHANGED = function() Mark("bank") end,
    MAIL_SHOW = function() mailOpen = true Mark("mail") end,
    -- client moderne : banque et courrier passent aussi par l'« interaction manager »
    PLAYER_INTERACTION_MANAGER_FRAME_SHOW = function(kind)
        local E = Enum and Enum.PlayerInteractionType
        if not E then return end
        if kind == E.Banker then bankOpen = true Mark("bank")
        elseif kind == E.MailInfo then mailOpen = true Mark("mail") end
    end,
    PLAYER_INTERACTION_MANAGER_FRAME_HIDE = function(kind)
        local E = Enum and Enum.PlayerInteractionType
        if not E then return end
        if kind == E.Banker then CloseBank()
        elseif kind == E.MailInfo then Flush() mailOpen = false end
    end,
    MAIL_INBOX_UPDATE = function() Mark("mail") end,
    MAIL_CLOSED = function() Flush() mailOpen = false end,
    QUEST_LOG_UPDATE = function() Mark("quests") end,
    QUEST_ACCEPTED = function(a, b)
        local qid = b or a
        LogEvent("quest_accepted", { questID = qid })
        Mark("quests")
    end,
    QUEST_TURNED_IN = function(qid, xp, money)
        LogEvent("quest_turned_in", { questID = qid, xp = xp, money = money })
        Mark("quests", "completed", "identity")
    end,
    QUEST_REMOVED = function(qid) Mark("quests") end,
    UPDATE_FACTION = function() Mark("reputations") end,
    SKILL_LINES_CHANGED = function() Mark("skills") end,
    CHARACTER_POINTS_CHANGED = function() Mark("talents") end,
    TRAIT_CONFIG_UPDATED = function() Mark("talents") end,
    SPELLS_CHANGED = function() Mark("spells") end,
    LEARNED_SPELL_IN_TAB = function() Mark("spells") end,
    LEARNED_SPELL_IN_SKILL_LINE = function() Mark("spells") end,
    TRADE_SKILL_SHOW = function() tradeOpen = true Mark("professions") end,
    TRADE_SKILL_UPDATE = function() Mark("professions") end,
    TRADE_SKILL_CLOSE = function() Flush() tradeOpen = false Mark("cooldowns") end,
    UPDATE_INSTANCE_INFO = function() Mark("lockouts") end,
    UNIT_SPELLCAST_SUCCEEDED = function(unit) if unit == "player" and tradeOpen then Mark("cooldowns") end end,
    CRAFT_SHOW = function() craftOpen = true Mark("professions") end,
    CRAFT_UPDATE = function() Mark("professions") end,
    CRAFT_CLOSE = function() Flush() craftOpen = false end,
    PLAYER_DEAD = function() LogEvent("death", {}) end,
    PLAYER_LOGOUT = function()
        leaving = true
        if me then me.lastLogout = time() end
    end,
}

local frame = CreateFrame("Frame")
frame:RegisterEvent("ADDON_LOADED")
frame:SetScript("OnEvent", function(_, event, ...)
    if event == "ADDON_LOADED" then
        if ... == "BigiTools" then
            InitDB()
            for ev in pairs(ON) do
                if ev:find("^UNIT_") and frame.RegisterUnitEvent then pcall(frame.RegisterUnitEvent, frame, ev, "player")
                else pcall(frame.RegisterEvent, frame, ev) end
            end
        end
        return
    end
    if db then -- diagnostic : dernier passage de chaque événement
        db.seen = db.seen or {}
        db.seen[event] = time()
    end
    local h = ON[event]
    if h and me then
        local ok, err = pcall(h, ...)
        if not ok and db then
            db.errors = db.errors or {}
            db.errors[event] = { t = time(), err = tostring(err) }
        end
    end
end)

---------------------------------------------------------------------------
-- Rappel des mises à jour d'addons (fichier Reminder.lua écrit par l'app)
---------------------------------------------------------------------------
reminderShown = false
ShowReminder = function(force)
    local r = BigiToolsReminder
    if type(r) ~= "table" or type(r.updates) ~= "table" or #r.updates == 0 then
        if force then print("|cff9f7fffBigiTools|r : addons à jour.") end
        return
    end
    if not force and r.t and time() - r.t > 7 * 86400 then return end -- vérification trop ancienne
    local names = {}
    for i, u in ipairs(r.updates) do
        if i <= 8 then names[#names + 1] = u.name end
    end
    local more = #r.updates > 8 and (" et %d autre(s)"):format(#r.updates - 8) or ""
    print(("|cff9f7fffBigiTools|r : |cffffd100%d addon%s à mettre à jour|r : %s%s."):format(#r.updates, #r.updates > 1 and "s" or "", table.concat(names, ", "), more))
    print("|cff9f7fffBigiTools|r : mise à jour dans |cffffd100BigiTools > Addons|r, puis /reload.")
    if force then return end
    local ok = pcall(function()
        local f = CreateFrame("Frame", "BigiToolsReminderFrame", UIParent, "BackdropTemplate")
        f:SetSize(380, 96)
        -- sous la flèche du guide, qui reste lisible
        local g = BigiToolsGuideFrame
        if g and g:IsShown() then f:SetPoint("TOP", g, "BOTTOM", 0, -14) else f:SetPoint("TOP", UIParent, "TOP", 0, -140) end
        f:SetFrameStrata("DIALOG")
        f:SetBackdrop({ bgFile = "Interface\\DialogFrame\\UI-DialogBox-Background-Dark",
            edgeFile = "Interface\\DialogFrame\\UI-DialogBox-Gold-Border", tile = true, tileSize = 32, edgeSize = 24,
            insets = { left = 6, right = 6, top = 6, bottom = 6 } })
        local icon = f:CreateTexture(nil, "ARTWORK")
        icon:SetSize(44, 44)
        icon:SetPoint("LEFT", 16, 0)
        icon:SetTexture("Interface\\Icons\\INV_Misc_Book_09")
        local title = f:CreateFontString(nil, "ARTWORK", "GameFontNormalLarge")
        title:SetPoint("TOPLEFT", icon, "TOPRIGHT", 12, -2)
        title:SetText(("BigiTools : %d addon%s à mettre à jour"):format(#r.updates, #r.updates > 1 and "s" or ""))
        local txt = f:CreateFontString(nil, "ARTWORK", "GameFontHighlightSmall")
        txt:SetPoint("TOPLEFT", title, "BOTTOMLEFT", 0, -6)
        txt:SetWidth(290)
        txt:SetJustifyH("LEFT")
        txt:SetText(table.concat(names, ", ") .. more .. "\nMise à jour : BigiTools, onglet Addons.")
        local close = CreateFrame("Button", nil, f, "UIPanelCloseButton")
        close:SetPoint("TOPRIGHT", -2, -2)
        f:EnableMouse(true)
        f:SetMovable(true)
        f:RegisterForDrag("LeftButton")
        f:SetScript("OnDragStart", f.StartMoving)
        f:SetScript("OnDragStop", f.StopMovingOrSizing)
        C_Timer.After(12, function() if f:IsShown() then f:Hide() end end)
    end)
    if not ok then print("|cff9f7fffBigiTools|r : fenêtre de rappel indisponible.") end
end

---------------------------------------------------------------------------
-- /bigitools : état de la collecte
---------------------------------------------------------------------------
local LABELS = {
    identity = "Personnage, XP, or", position = "Position", equipment = "Équipement", bags = "Sacs",
    bank = "Banque", mail = "Courrier", quests = "Journal de quêtes", completed = "Quêtes terminées",
    reputations = "Réputations", skills = "Compétences", talents = "Talents", spells = "Sorts",
    professions = "Recettes de métier", stats = "Caractéristiques", taxi = "Points de vol",
}
local ORDER = { "identity", "position", "equipment", "bags", "bank", "mail", "quests", "completed",
    "reputations", "skills", "talents", "spells", "professions", "stats", "taxi" }

local function Ago(t)
    if not t then return "|cffff5555jamais|r" end
    local d = time() - t
    local floor = math.floor
    if d < 60 then return "|cff55ff55à l'instant|r" end
    if d < 3600 then return ("|cff55ff55il y a %d min|r"):format(floor(d / 60)) end
    if d < 86400 then return ("|cffffff55il y a %d h|r"):format(floor(d / 3600)) end
    return ("|cffff9955il y a %d j|r"):format(floor(d / 86400))
end

SLASH_BIGITOOLS1 = "/bigitools"
SlashCmdList.BIGITOOLS = function(msg)
    -- sans rien derrière : le menu de réglages ; « /bigitools etat » : l'état de la collecte
    if strtrim(msg or "") == "" then if BigiToolsOptions then BigiToolsOptions.Open() end return end
    if not me then return end
    if msg and msg:lower():find("addon") then ShowReminder(true) return end
    if msg and msg:lower():find("minicarte") then
        db.guideNoMinimapPath = not db.guideNoMinimapPath or nil
        print("|cff9f7fffBigiTools|r tracé du chemin sur la minicarte : " .. (db.guideNoMinimapPath and "masqué" or "affiché"))
        return
    end
    if msg and msg:lower():find("carte") then
        db.guideNoMapPath = not db.guideNoMapPath or nil
        print("|cff9f7fffBigiTools|r tracé du chemin sur la grande carte : " .. (db.guideNoMapPath and "masqué" or "affiché"))
        return
    end
    if msg and msg:lower():find("vol") then
        db.noTaxiPath = not db.noTaxiPath or nil
        print("|cff9f7fffBigiTools|r destination sur la carte des vols : " .. (db.noTaxiPath and "masquée" or "affichée"))
        return
    end
    if msg and msg:lower():find("chemin") then
        if BigiToolsArrowNav then for _, l in ipairs(BigiToolsArrowNav()) do print("|cff9f7fffBigiTools|r " .. l) end end
        return
    end
    if msg and msg:lower():find("direct") then if BigiToolsLive then BigiToolsLive.Toggle() end return end
    if msg and msg:lower():find("radar") then
        local m = msg:lower()
        if m:find("test") then if BigiToolsRadar then BigiToolsRadar.Test() end return end
        db.noRadar = m:find("off") and true or nil
        print(("|cff9f7fffBigiTools|r radar de groupes : %s (%d donjon(s) utiles). Test : /bigitools radar test."):format(db.noRadar and "désactivé" or "activé", BigiToolsRadar and BigiToolsRadar.Count() or 0))
        return
    end
    if msg and msg:lower():find("infobulle") then
        if BigiToolsTips then
            if msg:lower():find("info") and msg:lower():find("infos") then print("|cff9f7fffBigiTools|r infobulle : " .. BigiToolsTips.Info()) return end
            BigiToolsTips.Toggle()
            print("|cff9f7fffBigiTools|r infobulle : " .. BigiToolsTips.Info())
        end
        return
    end
    if msg and msg:lower():find("journ") then
        db.noLogs = msg:lower():find("off") and true or nil
        if db.noLogs then
            if LoggingCombat then pcall(LoggingCombat, false) end
            if LoggingChat then pcall(LoggingChat, false) end
            print("|cff9f7fffBigiTools|r journaux de combat et de chat : désactivés. Réactivation : /bigitools journaux on.")
        else
            logsDone = false
            EnableLogs()
            print("|cff9f7fffBigiTools|r journaux de combat et de chat : activés à chaque connexion.")
        end
        return
    end
    print("|cff9f7fffBigiTools|r " .. VERSION .. " · " .. key)
    for _, s in ipairs(ORDER) do
        local extra = ""
        if s == "quests" and me.quests then extra = (" (%d)"):format(#me.quests) end
        if s == "completed" and me.completedQuests then extra = (" (%d)"):format(#me.completedQuests) end
        if s == "professions" and me.professions then
            local n = 0 for _ in pairs(me.professions) do n = n + 1 end
            extra = (" (%d métier(s))"):format(n)
        end
        print(("  %s%s : %s"):format(LABELS[s], extra, Ago(me.ts[s])))
    end
    if me.questsCollapsedHeaders and #me.questsCollapsedHeaders > 0 then
        print("  |cffffff55Titres repliés dans le journal (quêtes non lues) :|r " .. table.concat(me.questsCollapsedHeaders, ", "))
    end
    if db.errors and next(db.errors) then
        print("  |cffff5555Erreurs :|r")
        for k, e in pairs(db.errors) do print(("    %s : %s"):format(k, e.err)) end
    end
    print("  Banque, courrier, recettes : enregistrés à l'ouverture de la fenêtre. Écriture sur disque au /reload ou à la déconnexion.")
    print("  |cffffd100/bigitools addons|r : addons à mettre à jour.")
    print("  |cffffd100/bigitools vol|r : destination du guide sur la carte des vols.")
    print("  |cffffd100/bigitools direct|r : activer ou couper la liaison en direct avec l'app.")
    print("  |cffffd100/bt <question>|r : question à l'app, sans capture. Réponse : Entrée, Ctrl+V, Entrée. |cffffd100/bt stop|r : effacer le repère.")
    print("  |cffffd100/bigitools screen|r : capture d'écran envoyée à l'app. |cffffd100/bigitools bouton|r : afficher ou masquer le bouton.")
end
