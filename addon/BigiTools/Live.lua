-- BigiTools : liaison en direct avec l'app.
-- Une colonne de 8 pixels de large (2 colonnes de cases de 4 px), collée au bord droit de l'écran, depuis le haut,
-- mise à jour 4 fois par seconde : un marqueur de couleur (magenta, cyan, jaune, magenta) puis des cases noires ou
-- blanches (les bits), lus de haut en bas dans la colonne de gauche, puis dans celle de droite. Toujours au premier plan
-- (sinon l'app ne peut pas la lire) ; elle descend d'environ 410 px, loin des fenêtres du bas (Recount…). L'app la lit en capture
-- d'écran, sur le PC, sans IA. Aucune action n'est envoyée au jeu. /bigitools direct pour la couper ou la remettre.
--
-- Chaque image : en-tête + état de base (toujours) + une « page » de détails, à tour de rôle (1, 2, 3).
--   version 4 (=3) | page 4
--   base : uiMapID 16 (dans une instance : 60 000 + identifiant de l'instance) | x 10 (‰) | y 10 (‰) | orientation 6 (63 = inconnue) | niveau 7 | classe 4 | vie % 7 | mana % 7
--          combat 1 | mort 1 | monture 1 | en vol 1 | quête suivie 20 | quête terminée 1
--   page (88 bits) :
--     1 perso : or en pièces de cuivre 32 | XP ‰ 10 | repos % du niveau 8 | places libres 8 | places totales 8 | durabilité mini % 7
--     2 quête suivie : ID 20 | nb d'objectifs 3 | 4 × (fait 8, requis 8)
--     3 cible : ID du PNJ 24 | niveau 7 (0 aucune, 127 = ??) | type 3 | vie % 7 | réaction 2 | joueur 1
--     4 message (question tapée avec /bt) : numéro 6 | morceau 5 (0..) | nombre de morceaux 5 | 9 octets de texte UTF-8
--       chaque morceau passe deux fois ; pendant l'envoi, la page 4 remplace les autres (≈ 0,5 s par morceau)
--   compteur 4 | somme de contrôle 8 (somme de tous les champs % 256)
-- Valeurs illisibles (« secrètes ») : 127, 1023… = inconnu.

local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end
local function R(fn, ...)
    if type(fn) ~= "function" then return end
    local res = { pcall(fn, ...) }
    if not res[1] then return end
    for i = 2, #res do if issecret(res[i]) then res[i] = nil end end
    return unpack(res, 2, table.maxn(res))
end
local function NS(name) local t = _G[name] return type(t) == "table" and t or nil end

local VERSION, PX, PAYLOAD = 3, 4, 88 -- une case = 4 × 4 pixels physiques (lisible même si la capture est réduite à 60 %)
local CORE = { 16, 10, 10, 6, 7, 4, 7, 7, 1, 1, 1, 1, 20, 1 }
local NBITS = 4 + 4 + PAYLOAD + 4 + 8
for _, n in ipairs(CORE) do NBITS = NBITS + n end

local strip = CreateFrame("Frame", "BigiToolsLiveStrip", UIParent)
strip:SetFrameStrata("TOOLTIP")
strip:SetFrameLevel(9999)
strip:SetIgnoreParentScale(true)
strip:SetPoint("TOPRIGHT", UIParent, "TOPRIGHT", 0, 0)

local ROWS = math.ceil((4 + NBITS + 1) / 2) -- cases par colonne
local cells = {}
local MARK = { { 1, 0, 1 }, { 0, 1, 1 }, { 1, 1, 0 }, { 1, 0, 1 } }
for i = 1, #MARK + NBITS + 1 do
    local t = strip:CreateTexture(nil, "OVERLAY")
    t:SetSize(PX, PX)
    local col, row = math.floor((i - 1) / ROWS), (i - 1) % ROWS
    t:SetPoint("TOPLEFT", strip, "TOPLEFT", col * PX, -row * PX)
    local c = MARK[i] or (i == #MARK + NBITS + 1 and { 1, 1, 0 }) -- marqueur de fin jaune
    if c then t:SetColorTexture(c[1], c[2], c[3], 1) end
    cells[i] = t
end
strip:SetSize(2 * PX, ROWS * PX)

-- 1 unité = 1 pixel physique, quelle que soit l'échelle de l'interface
local function Rescale()
    local _, h = GetPhysicalScreenSize()
    if h and h > 0 then strip:SetScale(768 / h) end
end

local function TrackedQuest()
    local QL = NS("C_QuestLog")
    if not QL then return 0, false end
    local ST = NS("C_SuperTrack")
    local qid = ST and R(ST.GetSuperTrackedQuestID) or nil
    if not qid or qid == 0 then
        local n = R(QL.GetNumQuestWatches) or 0
        if n > 0 then qid = R(QL.GetQuestIDForQuestWatchIndex, 1) end
    end
    if not qid or qid == 0 then return 0, false end
    return qid, R(QL.IsComplete, qid) and true or false
end

local function pct(a, b) return (a and b and b > 0) and math.floor(a / b * 100 + 0.5) or 127 end

-- Pages de détails -------------------------------------------------------
local function PagePerso(put)
    put(R(GetMoney) or 0, 32)
    local xp, xpMax = R(UnitXP, "player"), R(UnitXPMax, "player")
    put((xp and xpMax and xpMax > 0) and math.floor(xp / xpMax * 1000) or 1023, 10)
    local rest = R(GetXPExhaustion)
    put((rest and xpMax and xpMax > 0) and math.min(254, math.floor(rest / xpMax * 100)) or (rest == nil and 0 or 255), 8)
    local CC = NS("C_Container")
    local free, total = 0, 0
    for bag = 0, 5 do
        local n = CC and R(CC.GetContainerNumSlots, bag) or 0
        if n and n > 0 then
            total = total + n
            free = free + ((CC and R(CC.GetContainerNumFreeSlots, bag)) or 0)
        end
    end
    put(free, 8)
    put(total, 8)
    local worst = 127
    for slot = 1, 18 do
        local cur, max = R(GetInventoryItemDurability, slot)
        if cur and max and max > 0 then worst = math.min(worst, math.floor(cur / max * 100)) end
    end
    put(worst, 7)
    return 32 + 10 + 8 + 8 + 8 + 7
end

local function PageQuete(put)
    local qid = TrackedQuest()
    put(qid or 0, 20)
    local objs = (qid and qid > 0 and NS("C_QuestLog")) and R(C_QuestLog.GetQuestObjectives, qid) or nil
    local list = {}
    if type(objs) == "table" then
        for _, o in ipairs(objs) do
            if type(o) == "table" and not issecret(o) then list[#list + 1] = o end
            if #list == 4 then break end
        end
    end
    put(#list, 3)
    for i = 1, 4 do
        local o = list[i]
        local have = o and tonumber(o.numFulfilled) or 0
        local need = o and tonumber(o.numRequired) or 0
        if o and o.finished and need == 0 then have, need = 1, 1 end
        put(have, 8)
        put(need, 8)
    end
    return 20 + 3 + 64
end

local CLASSIF = { normal = 0, elite = 1, rare = 2, rareelite = 3, worldboss = 4, trivial = 5, minus = 6 }
local function PageCible(put)
    local exists = R(UnitExists, "target")
    local guid = exists and R(UnitGUID, "target") or nil
    local npc = guid and tonumber(guid:match("^%a+%-%d+%-%d+%-%d+%-%d+%-(%d+)%-")) or 0
    put(npc or 0, 24)
    local lvl = exists and R(UnitLevel, "target") or nil
    put(not exists and 0 or (lvl and lvl > 0 and lvl or 127), 7)
    put(exists and (CLASSIF[R(UnitClassification, "target") or "normal"] or 0) or 0, 3)
    put(exists and pct(R(UnitHealth, "target"), R(UnitHealthMax, "target")) or 127, 7)
    local re = exists and R(UnitReaction, "player", "target") or nil
    put(not re and 3 or re < 4 and 0 or re == 4 and 1 or 2, 2)
    put(exists and R(UnitIsPlayer, "target") and 1 or 0, 1)
    return 24 + 7 + 3 + 7 + 2 + 1
end
local PAGES = { PagePerso, PageQuete, PageCible }

-- Message en cours d'envoi : { id, bytes, parts, order = liste des morceaux à envoyer, pos }
local MSG_MAX, msgId, msg = 279, 0, nil -- 31 morceaux de 9 octets au plus
local function PageMessage(put)
    local part = msg.order[msg.pos]
    put(msg.id, 6)
    put(part, 5)
    put(msg.parts, 5)
    for k = 1, 9 do put(msg.bytes[part * 9 + k] or 0, 8) end
    msg.pos = msg.pos + 1
    if msg.pos > #msg.order then msg = nil end
    return 6 + 5 + 5 + 72
end

-- Encodage ---------------------------------------------------------------
local seq, page = 0, 0
local function Encode()
    local fields = {}
    local function put(v, n)
        v = math.floor(tonumber(v) or 0)
        local max = 2 ^ n - 1
        if v < 0 then v = 0 elseif v > max then v = max end
        fields[#fields + 1] = { v, n }
    end
    local sendMsg = msg ~= nil
    if not sendMsg then page = page % #PAGES + 1 end
    put(VERSION, 4)
    put(sendMsg and 4 or page, 4)
    local M = NS("C_Map")
    local mapID = M and R(M.GetBestMapForUnit, "player") or 0
    local x, y
    if mapID and mapID > 0 then
        local pos = R(M.GetPlayerMapPosition, mapID, "player")
        if pos and pos.GetXY then x, y = R(pos.GetXY, pos) end
    end
    local f = R(GetPlayerFacing)
    local _, _, classID = R(UnitClass, "player")
    local qid, done = TrackedQuest()
    -- dans une instance, le jeu ne donne pas de carte : on envoie l'identifiant de l'instance (GetInstanceInfo), décalé de 60 000
    if (not mapID or mapID == 0) and R(IsInInstance) then
        local instID = select(8, R(GetInstanceInfo))
        if type(instID) == "number" and instID > 0 and instID < 5000 then mapID = 60000 + instID end
    end
    put(mapID or 0, 16)
    put(x and math.floor(x * 1000 + 0.5) or 1023, 10)
    put(y and math.floor(y * 1000 + 0.5) or 1023, 10)
    put(type(f) == "number" and (math.floor(f / (2 * math.pi) * 63 + 0.5) % 63) or 63, 6)
    put(R(UnitLevel, "player") or 0, 7)
    put(classID or 0, 4)
    put(pct(R(UnitHealth, "player"), R(UnitHealthMax, "player")), 7)
    put(pct(R(UnitPower, "player"), R(UnitPowerMax, "player")), 7)
    put(R(UnitAffectingCombat, "player") and 1 or 0, 1)
    put(R(UnitIsDeadOrGhost, "player") and 1 or 0, 1)
    put(R(IsMounted) and 1 or 0, 1)
    put(R(UnitOnTaxi, "player") and 1 or 0, 1)
    put(qid or 0, 20)
    put(done and 1 or 0, 1)
    -- page de détails, complétée par des zéros jusqu'à PAYLOAD bits
    local ok, used = pcall(sendMsg and PageMessage or PAGES[page], put)
    used = ok and used or 0
    if not ok then fields = { fields[1], fields[2], unpack(fields, 3, 16) } end
    local filled = 0
    for i = 17, #fields do filled = filled + fields[i][2] end
    while filled < PAYLOAD do local n = math.min(16, PAYLOAD - filled) put(0, n) filled = filled + n end
    seq = (seq + 1) % 16
    put(seq, 4)
    local sum = 0
    for _, fv in ipairs(fields) do sum = sum + fv[1] end
    put(sum % 256, 8)
    local i = #MARK
    for _, fv in ipairs(fields) do
        local v, n = fv[1], fv[2]
        for b = n - 1, 0, -1 do
            i = i + 1
            local bit = math.floor(v / 2 ^ b) % 2
            cells[i]:SetColorTexture(bit, bit, bit, 1)
        end
    end
end

local elapsed = 0
strip:SetScript("OnUpdate", function(_, dt)
    elapsed = elapsed + dt
    if elapsed < 0.25 then return end
    elapsed = 0
    Encode()
end)

local ev = CreateFrame("Frame")
ev:RegisterEvent("PLAYER_LOGIN")
ev:RegisterEvent("UI_SCALE_CHANGED")
ev:RegisterEvent("DISPLAY_SIZE_CHANGED")
ev:SetScript("OnEvent", function()
    Rescale()
    local db = BigiToolsDB or {}
    strip:SetShown(db.live ~= false)
end)

-- /bigitools direct : couper ou remettre la bande
BigiToolsLive = {
    -- envoie un texte à l'app par la bande (renvoie false si la bande est coupée)
    Send = function(text)
        if not strip:IsShown() then return false end
        text = tostring(text or ""):sub(1, MSG_MAX)
        local bytes = { text:byte(1, -1) }
        local parts = math.max(1, math.ceil(#bytes / 9))
        local order = {}
        for pass = 1, 2 do for p = 0, parts - 1 do order[#order + 1] = p end end
        msgId = msgId % 63 + 1
        msg = { id = msgId, bytes = bytes, parts = parts, order = order, pos = 1 }
        return true, parts
    end,
    Toggle = function()
        BigiToolsDB = BigiToolsDB or {}
        BigiToolsDB.live = not (BigiToolsDB.live ~= false)
        strip:SetShown(BigiToolsDB.live)
        print(("|cff33ff99BigiTools|r liaison en direct %s"):format(BigiToolsDB.live and "|cff55ff55activée|r" or "|cffff5555coupée|r"))
    end,
}
