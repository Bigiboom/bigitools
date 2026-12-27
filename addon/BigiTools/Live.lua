-- BigiTools : liaison en direct avec l'app.
-- Deux affichages au choix (menu de l'addon), même contenu :
--   anneau (par défaut) : points autour de la minicarte, format v5 (Ring.lua). Page de 230 bits au lieu de 480, et 10 bits de plus après
--     la base : x 4, y 4 (seizièmes de millième), orientation 2 (quarts de cran). Le reste est identique.
--   bloc : cases de couleur, format v4, décrit ci-dessous. Pris d'office si l'anneau ne peut pas faire le tour de la minicarte.
--
-- Un bloc de cases de 4 px, par défaut collé en haut du bord droit de l'écran. Position et forme se choisissent dans le menu
-- de l'addon (appliquées au /reload) : colonne (2 cases de large), large (4), bloc (8) ou carré (15) : même contenu.
-- Il commence par un marqueur de couleur (magenta, cyan, jaune, magenta) en haut à gauche, puis porte des bits, lus de haut en
-- bas colonne par colonne, de gauche à droite. L'app le lit en capture d'écran, sur le PC, sans IA. Aucune action n'est envoyée au jeu.
--
-- Format v4 : 3 bits par case (rouge, vert, bleu allumés ou non). Page de 480 bits, compteur 8, somme de contrôle 16, et une
-- page 5 : les cases de sac et les quêtes qui changent, en direct. (L'ancien format v3, noir et blanc, reste lu par l'app.)
--
-- Chaque image : en-tête + état de base (toujours) + une « page » à tour de rôle.
--   en-tête : version 4 | page 4
--   base : uiMapID 16 (dans une instance : 60 000 + identifiant de l'instance) | x 10 (‰) | y 10 (‰) | orientation 6 (63 = inconnue) | niveau 7 | classe 4 | vie % 7 | mana % 7
--          combat 1 | mort 1 | monture 1 | en vol 1 | quête suivie 20 | quête terminée 1
--   pages :
--     1 perso : or en pièces de cuivre 32 | XP ‰ 10 | repos % du niveau 8 | places libres 8 | places totales 8 | durabilité mini % 7
--     2 quête suivie : ID 20 | nb d'objectifs 3 | 4 × (fait 8, requis 8)
--     3 cible : ID du PNJ 24 | niveau 7 (0 aucune, 127 = ??) | type 3 | vie % 7 | réaction 2 | joueur 1
--     4 message (question tapée avec /bt) : numéro 6 | morceau 5 (0..) | nombre de morceaux 5 | 9 octets de texte UTF-8
--       chaque morceau passe deux fois ; pendant l'envoi, la page 4 remplace les autres
--     5 (grand seulement) enregistrements, chacun : type 3 puis ses champs ; type 0 = fin. Une page qui porte un changement
--       part deux fois de suite (même contenu) ; l'envoi complet (toutes les 30 s) part une fois
--       1 case de sac : sac 4, case 6, objet 20 (0 = vide), quantité 10      2 taille d'un sac : sac 4, places 6
--       3 quête : ID 20, terminée 1, nb d'objectifs 3, puis (fait 8, requis 8) par objectif
--       4 quête retirée : ID 20      5 début d'envoi complet : quoi 1 (0 sacs, 1 quêtes), génération 4
--       6 fin d'envoi complet : quoi 1, génération 4, nettoyage permis 1 (0 si des quêtes sont cachées sous un titre replié)
--       7 étendu : sous-type 2, puis 0 = rang de métier : métier 12, rang 9, plafond 9 ; 1 = sort appris : ID 21 ;
--         2 = quête d'un membre du groupe : place 2 (0 = party1), quête 20, état 2 (0 en cours, 1 terminée, 2 plus dans son journal,
--           3 rendue), nombre d'objectifs 3, puis fait 8 / requis 8 ; 3 = place 2, quoi 2 : 0 = oubli de cette place du groupe,
--           1 = quête rendue à l'instant par le joueur (place ignorée) : quête 20 (QUEST_TURNED_IN : le guide la valide sans attendre le /reload)
--           2 = case de sac occupée, avec son état lié (place ignorée) : sac 4, case 6, objet 20, quantité 10, lié 1. Le type 1 sert aux
--           cases vides et aux objets dont le jeu ne dit pas s'ils sont liés
--     8 identité : empreinte du perso 24 | empreinte du guide chargé en jeu 24 (0 = aucun)
--   compteur | somme de contrôle (somme de tous les champs, modulo 2^bits)
-- Valeurs illisibles (« secrètes ») : 127, 1023… = inconnu.

local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end
-- nombre de valeurs compté avant lecture : une valeur vide au milieu ne coupe pas la suite. Cas courants sans table (appelé
-- plus de cent fois par image)
local function Clean(ok, ...)
    if not ok then return end
    local n = select("#", ...)
    if n == 0 then return end
    if n == 1 then local a = ... if issecret(a) then return nil end return a end
    if n == 2 then
        local a, b = ...
        if issecret(a) then a = nil end
        if issecret(b) then b = nil end
        return a, b
    end
    local t = { ... }
    for i = 1, n do if issecret(t[i]) then t[i] = nil end end
    return unpack(t, 1, n)
end
local function R(fn, ...)
    if type(fn) ~= "function" then return end
    return Clean(pcall(fn, ...))
end
local function NS(name) local t = _G[name] return type(t) == "table" and t or nil end
local function F(t, k) if type(t) ~= "table" then return nil end local v = t[k] if issecret(v) then return nil end return v end

local PX = 4 -- une case = 4 × 4 pixels physiques (lisible même si la capture est réduite à 60 %)
local FORMAT = { version = 4, payload = 480, seq = 8, check = 16, bpc = 3 }
local FORMAT_RING = { version = 5, payload = 230, seq = 8, check = 16, ring = true }
local CORE = { 16, 10, 10, 6, 7, 4, 7, 7, 1, 1, 1, 1, 20, 1 }
local MARK = { { 1, 0, 1 }, { 0, 1, 1 }, { 1, 1, 0 }, { 1, 0, 1 } }

local strip = CreateFrame("Frame", "BigiToolsLiveStrip", UIParent)
strip:SetFrameStrata("TOOLTIP")
strip:SetFrameLevel(9999)
strip:SetIgnoreParentScale(true)
strip:Hide()

local FMT, NBITS, ROWS, COLS, cells = nil, 0, 0, 2, {}

-- 1 unité = 1 pixel physique, quelle que soit l'échelle de l'interface
local function Rescale()
    local _, h = GetPhysicalScreenSize()
    if h and h > 0 then strip:SetScale(768 / h) end
end

-- Emplacement : en haut à droite par défaut, sinon celui choisi dans le menu (coin haut gauche, en pixels depuis le bas gauche)
local function Place()
    strip:ClearAllPoints()
    local p = BigiToolsDB and BigiToolsDB.livePos
    if type(p) == "table" and tonumber(p.left) and tonumber(p.top) then
        strip:SetPoint("TOPLEFT", UIParent, "BOTTOMLEFT", p.left, p.top)
    else
        strip:SetPoint("TOPRIGHT", UIParent, "TOPRIGHT", 0, 0)
    end
end

-- Position et format, gardés dans les données de l'addon : l'app les lit après le /reload pour savoir où regarder
local function SaveGeo()
    if not BigiToolsDB or not FMT then return end
    local sw, sh = GetPhysicalScreenSize()
    BigiToolsDB.liveGeo = { left = strip:GetLeft(), top = strip:GetTop(), w = strip:GetWidth(), h = strip:GetHeight(),
        screenW = sw, screenH = sh, cols = COLS, rows = ROWS, version = FMT.version, t = time() }
    if FMT.ring then BigiToolsDB.liveGeo.ring = R(BigiToolsRing.Geometry) end -- centre et rayon, en pixels depuis le bas gauche
    -- minicarte (en donjon, l'app y retrouve la position du joueur : le jeu ne la donne pas aux addons) : en pixels de l'écran
    local mm = _G.Minimap
    if mm and mm.GetLeft and R(mm.GetLeft, mm) then
        local k = (R(mm.GetEffectiveScale, mm) or 1) * (sh or 768) / 768
        BigiToolsDB.liveGeo.mm = { left = R(mm.GetLeft, mm) * k, top = R(mm.GetTop, mm) * k, w = R(mm.GetWidth, mm) * k, h = R(mm.GetHeight, mm) * k,
            rot = (GetCVar and R(GetCVar, "rotateMinimap")) == "1" }
    end -- format affiché (pas celui demandé pour le prochain /reload)
end

-- Range les cases selon la forme (COLS colonnes) ; appelé à la construction et quand la forme change dans le menu
local function Layout()
    ROWS = math.ceil(#cells / COLS) -- cases par colonne
    for i, t in ipairs(cells) do
        local col, row = math.floor((i - 1) / ROWS), (i - 1) % ROWS
        t:ClearAllPoints()
        t:SetPoint("TOPLEFT", strip, "TOPLEFT", col * PX, -row * PX)
    end
    strip:SetSize(COLS * PX, ROWS * PX)
end

-- Construit les cases (une fois par session) puis les range selon la forme choisie
local function Build()
    if FMT then return end
    FMT = FORMAT -- les cases sont prêtes même quand l'anneau est affiché : bascule immédiate depuis le menu
    COLS = ({ [2] = 2, [4] = 4, [8] = 8, [15] = 15 })[tonumber(BigiToolsDB and BigiToolsDB.liveCols) or 2] or 2
    NBITS = 4 + 4 + FMT.payload + FMT.seq + FMT.check
    for _, n in ipairs(CORE) do NBITS = NBITS + n end
    local dataCells = math.ceil(NBITS / FMT.bpc)
    for i = 1, #MARK + dataCells + 1 do
        local t = strip:CreateTexture(nil, "OVERLAY")
        t:SetSize(PX, PX)
        local c = MARK[i] or (i == #MARK + dataCells + 1 and { 1, 1, 0 }) -- marqueur de fin jaune
        t:SetColorTexture(c and c[1] or 0, c and c[2] or 0, c and c[3] or 0, 1)
        cells[i] = t
    end
    Layout()
    Rescale()
    Place()
end

-- Anneau ou bloc : l'anneau si le choix du menu le demande et s'il tient autour de la minicarte
local ring = BigiToolsRing
local function WantRing() return ring and (BigiToolsDB or {}).liveMode ~= "bloc" end
local function PickFormat()
    if not FMT then return end
    local ok, placed = false, false
    if WantRing() then ok, placed = pcall(ring.Place) if not ok and BigiToolsDB then BigiToolsDB.ringError = tostring(placed) end end
    FMT = ok and placed and FORMAT_RING or FORMAT
end

local function Visible() return FMT ~= nil and (FMT.ring and ring.frame or strip):IsShown() end

local function TrackedQuest()
    local QL = NS("C_QuestLog")
    if not QL then return 0, false end
    local ST = NS("C_SuperTrack")
    local qid = ST and R(ST.GetSuperTrackedQuestID) or nil
    if (not qid or qid == 0) and BigiUI and BigiUI.QueteVisee then qid = BigiUI.QueteVisee() end -- la traînée de BigiUI occupe le suivi du jeu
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
    put(R(IsIndoors) and 1 or 0, 1) -- à l'intérieur (grotte, mine) : l'app ouvre la carte de cette grotte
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
end
-- Groupe : les autres membres (party1 à party4 ; en raid, ceux du même sous-groupe), dans l'ordre du jeu.
-- Le jeu donne leur position hors des instances ; dedans, x et y valent 1023 (inconnus).
local function GroupUnits()
    local list = {}
    for k = 1, 4 do local u = "party" .. k if R(UnitExists, u) then list[#list + 1] = u end end
    return list
end
-- page 6 : nombre de membres, puis pour chacun carte 16, x 10, y 10 (millièmes), classe 4, niveau 7, vie 7 (%), mort 1
local function PageGroupe(put)
    local list, M = GroupUnits(), NS("C_Map")
    put(#list, 3)
    for k = 1, 4 do
        local u = list[k]
        local map, x, y = 0, nil, nil
        if u and M and R(UnitIsConnected, u) ~= false then
            map = R(M.GetBestMapForUnit, u) or 0
            if map > 0 then
                local pos = R(M.GetPlayerMapPosition, map, u)
                if pos and pos.GetXY then x, y = R(pos.GetXY, pos) end
            end
        end
        local classID = 0
        if u then local _, _, c = R(UnitClass, u) classID = c or 0 end
        put(map, 16)
        put(x and math.floor(x * 1000 + 0.5) or 1023, 10)
        put(y and math.floor(y * 1000 + 0.5) or 1023, 10)
        put(classID, 4)
        put(u and (R(UnitLevel, u) or 0) or 0, 7)
        put(u and pct(R(UnitHealth, u), R(UnitHealthMax, u)) or 127, 7)
        put(u and R(UnitIsDeadOrGhost, u) and 1 or 0, 1)
    end
end
-- page 7 : le nom d'un membre (à tour de rôle) : place 2 (0 = party1), longueur 5, puis 24 octets UTF-8
local namePos = 0
local function PageNoms(put)
    local list = GroupUnits()
    if #list == 0 then put(0, 2) put(0, 5) return end
    namePos = namePos % #list + 1
    local name = R(UnitName, list[namePos]) or ""
    if #name > 24 then name = name:sub(1, 24) end
    if #name > 0 and name:byte(#name) >= 192 then name = name:sub(1, #name - 1) end -- début de caractère coupé
    put(namePos - 1, 2)
    put(#name, 5)
    for k = 1, 24 do put(name:byte(k) or 0, 8) end
end
-- page 8 : quel perso joue et quel guide la flèche suit (empreintes, jamais les noms) ; même calcul dans livecodec.js (liveHash)
local function Hash(s)
    local h = 7
    for i = 1, #s do h = (h * 31 + s:byte(i)) % 16777213 end
    return h
end
local function PageIdentite(put)
    local S = BigiToolsSteps
    local plan = S and S.Plan and S.Plan()
    put(BigiToolsKey and Hash(BigiToolsKey) or 0, 24)
    put(plan and type(plan.id) == "string" and Hash(plan.id) or 0, 24)
end
local PAGES = { PagePerso, PageQuete, PageCible }
-- rotation des pages de détails ; en groupe (format couleurs), la position du groupe passe souvent et les noms de temps en temps
local ROT_SOLO = { { 1, PagePerso }, { 2, PageQuete }, { 3, PageCible }, { 8, PageIdentite } }
local ROT_GROUP = { { 1, PagePerso }, { 6, PageGroupe }, { 2, PageQuete }, { 6, PageGroupe }, { 3, PageCible }, { 6, PageGroupe }, { 7, PageNoms }, { 8, PageIdentite } }

-- Message en cours d'envoi (/bt) : { id, bytes, parts, order = liste des morceaux à envoyer, pos }
-- numéro de départ différent à chaque /reload : la première question d'une session n'est pas prise pour la dernière de la précédente
local MSG_MAX, msgId, msg = 279, (type(time) == "function" and time() or 0) % 63, nil -- 31 morceaux de 9 octets au plus
local function PageMessage(put)
    local part = msg.order[msg.pos]
    put(msg.id, 6)
    put(part, 5)
    put(msg.parts, 5)
    for k = 1, 9 do put(msg.bytes[part * 9 + k] or 0, 8) end
    msg.pos = msg.pos + 1
    if msg.pos > #msg.order then msg = nil end
end

-- Flux des sacs et des quêtes (format grand) -------------------------------
-- Chaque enregistrement : liste de { valeur, bits }. On n'envoie que ce qui change ; tout est renvoyé une fois par minute.
-- la file se vide par le début : sa fin est tenue à part (« # » n'est pas fiable sur une table à trous)
local queue, qpos, qend = {}, 1, 0
local lastSlot, lastSize, lastQuest = {}, {}, {}
local gen, lastFull = 0, -1000
-- rep : changement en direct, envoyé deux fois (une image perdue ne le perd pas) ; l'envoi complet, lui, part une fois
local inFull = false
local function Push(rec)
    if not Visible() or qend - qpos > 2000 then return end -- bande coupée : tout est renvoyé à sa remise en route
    rec.rep = not inFull
    qend = qend + 1
    queue[qend] = rec
end
local function RecBits(rec) local n = 0 for _, f in ipairs(rec) do n = n + f[2] end return n end
local REAGENT_BAG = (Enum and Enum.BagIndex and Enum.BagIndex.ReagentBag) or ((NUM_BAG_SLOTS or 4) + 1)

local function ScanBags(full)
    local CC = NS("C_Container")
    if not CC then return end
    inFull = full and true or false
    if full then Push({ { 5, 3 }, { 0, 1 }, { gen, 4 } }) end
    for _, bag in ipairs({ 0, 1, 2, 3, 4, REAGENT_BAG }) do
        local n = R(CC.GetContainerNumSlots, bag) or 0
        if bag >= 0 and bag < 15 then
            if full or lastSize[bag] ~= n then lastSize[bag] = n Push({ { 2, 3 }, { bag, 4 }, { math.min(n, 63), 6 } }) end
            for slot = 1, math.min(n, 63) do
                local info = R(CC.GetContainerItemInfo, bag, slot)
                local id, count = tonumber(F(info, "itemID")) or 0, tonumber(F(info, "stackCount")) or 0
                local lie = F(info, "isBound") -- absent ou illisible : non dit
                if id == 0 then count, lie = 0, nil end
                local su = lie == true and 2 or lie == false and 1 or 0
                local key, val = bag * 100 + slot, (id * 1024 + math.min(count, 1023)) * 4 + su
                if full or lastSlot[key] ~= val then
                    lastSlot[key] = val
                    if su > 0 then
                        Push({ { 7, 3 }, { 3, 2 }, { 0, 2 }, { 2, 2 }, { bag, 4 }, { slot, 6 }, { id, 20 }, { math.min(count, 1023), 10 }, { su - 1, 1 } })
                    else
                        Push({ { 1, 3 }, { bag, 4 }, { slot, 6 }, { id, 20 }, { math.min(count, 1023), 10 } })
                    end
                end
            end
        end
    end
    if full then Push({ { 6, 3 }, { 0, 1 }, { gen, 4 }, { 1, 1 } }) end
    inFull = false
end

-- compteur sur 8 bits : au-delà de 255, l'avancement est ramené sur 254 tant que l'objectif n'est pas atteint
local function Compte(have, need)
    if need <= 255 then return math.min(have, 255), need end
    return have >= need and 255 or math.floor(have * 254 / need), 255
end
local function ScanQuests(full)
    local QL = NS("C_QuestLog")
    local n = QL and R(QL.GetNumQuestLogEntries)
    if not n then return end
    local seen, hidden = {}, false
    inFull = full and true or false
    if full then Push({ { 5, 3 }, { 1, 1 }, { gen, 4 } }) end
    for i = 1, n do
        local info = R(QL.GetInfo, i)
        if info then
            if F(info, "isHeader") then
                if F(info, "isCollapsed") then hidden = true end
            elseif not F(info, "isHidden") then
                local qid = tonumber(F(info, "questID"))
                if qid and qid > 0 then
                    seen[qid] = true
                    local done = R(QL.IsComplete, qid) and 1 or 0
                    local objs = R(QL.GetQuestObjectives, qid)
                    local list, sig = {}, tostring(done)
                    if type(objs) == "table" then
                        for _, o in ipairs(objs) do
                            if #list == 7 then break end
                            local have, need = tonumber(F(o, "numFulfilled")) or 0, tonumber(F(o, "numRequired")) or 0
                            if F(o, "finished") and need == 0 then have, need = 1, 1 end
                            list[#list + 1] = { Compte(have, need) }
                            sig = sig .. "," .. list[#list][1] .. "/" .. list[#list][2]
                        end
                    end
                    if full or lastQuest[qid] ~= sig then
                        lastQuest[qid] = sig
                        local rec = { { 3, 3 }, { qid, 20 }, { done, 1 }, { #list, 3 } }
                        for _, o in ipairs(list) do rec[#rec + 1] = { o[1], 8 } rec[#rec + 1] = { o[2], 8 } end
                        Push(rec)
                    end
                end
            end
        end
    end
    -- quêtes disparues du journal (rendues ou abandonnées). Un titre replié cache ses quêtes : on demande alors au jeu, quête par
    -- quête, si elle y est encore (C_QuestLog.IsOnQuest) ; sans réponse sûre, on ne dit rien
    local onQuest = QL and QL.IsOnQuest
    for qid in pairs(lastQuest) do
        if not seen[qid] then
            local gone = not hidden
            if hidden and onQuest then local r = R(onQuest, qid) if r == false then gone = true end end
            if gone then lastQuest[qid] = nil Push({ { 4, 3 }, { qid, 20 } }) end
        end
    end
    if full then Push({ { 6, 3 }, { 1, 1 }, { gen, 4 }, { hidden and 0 or 1, 1 } }) end
    inFull = false
end

-- Métiers (rang, plafond) et sorts appris : sans attendre le /reload (le guide valide « Monte Couture à 60 » ou « Apprends … »)
local PROF = { [164]=1, [165]=1, [171]=1, [182]=1, [185]=1, [186]=1, [197]=1, [202]=1, [333]=1, [356]=1, [393]=1, [129]=1, [633]=1 }
local lastSkill = {}
local function ScanSkills(full)
    local SK = NS("C_SkillInfo")
    local n = SK and R(SK.GetNumSkillLines)
    if not n then return end
    inFull = full and true or false
    for i = 1, n do
        local d = R(SK.GetSkillLineInfo, i)
        local id = d and not F(d, "isHeader") and tonumber(F(d, "skillID"))
        if id and PROF[id] then
            local rank, max = math.min(tonumber(F(d, "rank")) or 0, 511), math.min(tonumber(F(d, "maxRank")) or 0, 511)
            local sig = rank * 1000 + max
            if full or lastSkill[id] ~= sig then lastSkill[id] = sig Push({ { 7, 3 }, { 0, 2 }, { id, 12 }, { rank, 9 }, { max, 9 } }) end
        end
    end
    inFull = false
end
local function SpellLearned(id) id = tonumber(id) if id and id > 0 and id < 2097152 then Push({ { 7, 3 }, { 1, 2 }, { id, 21 } }) end end

-- Progression partagée avec le groupe ----------------------------------------
-- Messages d'addon cachés, au groupe seulement (jamais de chat, jamais de raid), comme Polestar : numéros de quêtes et compteurs,
-- jamais de texte. « 1H » : bonjour (qui a BigiTools ?) ; « 1C » : ma liste repart de zéro ; « 1Q|id:état:f/r:f/r;id:- » : mes quêtes
-- (« - » : plus dans le journal) ; « 1T|id » : je viens de la rendre. Reçu d'un membre : relayé à l'app (type 7, sous-type 2).
local PREFIX, CC = "BigiTools", NS("C_ChatInfo")
local peers = {}       -- [GUID du membre] = { [quête] = { st = état, obj = { { fait, requis }, … } } }
local mineSent = {}    -- ce que le groupe sait de mes quêtes : [quête] = signature
local partyDirty, helloAt, snapAt = false, -100, -100
local myTurned = {} -- mes quêtes rendues récemment (renvoyées dans chaque envoi complet : une image perdue ne les perd pas)
local function Short(n) n = n and tostring(n) or "" return (n:gsub("%-.*$", "")) end
local function InParty() return (R(GetNumSubgroupMembers) or 0) > 0 and not R(IsInRaid) end
local resendAt, helloLate, turnedLate = nil, false, {} -- envois à refaire : liste complète, réponse à un bonjour, quêtes rendues
local function SendParty(m)
    if not (CC and CC.SendAddonMessage and InParty()) then return true end
    local ok, r = pcall(CC.SendAddonMessage, PREFIX, m, "PARTY")
    if ok and (r == false or (type(r) == "number" and r ~= 0)) then resendAt = GetTime() + 10 return false end -- refusé (débit du jeu dépassé)
    return true
end
local function SendChunks(head, parts) -- découpe en messages de moins de 250 octets, quêtes entières
    local cur = ""
    for _, p in ipairs(parts) do
        if #cur + #p + 1 > 240 then SendParty(head .. cur) cur = "" end
        cur = cur == "" and p or (cur .. ";" .. p)
    end
    if cur ~= "" then SendParty(head .. cur) end
end
local function MyQuests()
    local QL, out = NS("C_QuestLog"), {}
    local n = QL and R(QL.GetNumQuestLogEntries)
    for i = 1, n or 0 do
        local info = R(QL.GetInfo, i)
        local qid = info and not F(info, "isHeader") and tonumber(F(info, "questID"))
        if qid and qid > 0 then
            local sig = R(QL.IsComplete, qid) and "1" or "0"
            local objs = R(QL.GetQuestObjectives, qid)
            for k, o in ipairs(type(objs) == "table" and objs or {}) do
                if k > 7 then break end
                local have, need = tonumber(F(o, "numFulfilled")) or 0, tonumber(F(o, "numRequired")) or 0
                if F(o, "finished") and need == 0 then have, need = 1, 1 end
                have, need = Compte(have, need)
                sig = sig .. ":" .. have .. "/" .. need
            end
            out[qid] = sig
        end
    end
    return out
end
local function ShareMine(full)
    if not InParty() then return end
    local now, parts = MyQuests(), {}
    if full then SendParty("1C") mineSent = {} end
    for qid, sig in pairs(now) do if mineSent[qid] ~= sig then parts[#parts + 1] = qid .. ":" .. sig mineSent[qid] = sig end end
    local QL = NS("C_QuestLog")
    -- titre replié dans le journal : la quête n'est plus listée mais toujours en cours
    for qid in pairs(mineSent) do if not now[qid] and not (QL and R(QL.IsOnQuest, qid)) then parts[#parts + 1] = qid .. ":-" mineSent[qid] = nil end end
    SendChunks("1Q|", parts)
end
-- expéditeur -> place dans le groupe (0 = party1) et GUID ; Forever : les noms portent un nom de famille, le client sait dire qui est qui
local function SlotOf(name)
    for k, u in ipairs(GroupUnits()) do
        if R(UnitIsUnit, name, u) or Short(R(UnitName, u)) == Short(name) then return k - 1, R(UnitGUID, u) end
    end
end
-- chaque champ tenu dans sa largeur (un membre pourrait envoyer n'importe quoi : un débordement décalerait toute la page)
local function ForwardQuest(slot, qid, q)
    qid, slot = tonumber(qid), tonumber(slot)
    if not qid or qid < 1 or qid >= 1048576 or not slot or slot < 0 or slot > 3 then return end
    local st, n = math.max(0, math.min(tonumber(q.st) or 0, 3)), math.min(#q.obj, 7)
    local rec = { { 7, 3 }, { 2, 2 }, { slot, 2 }, { math.floor(qid), 20 }, { st, 2 }, { n, 3 } }
    for k = 1, n do
        local o = q.obj[k]
        rec[#rec + 1] = { math.max(0, math.min(math.floor(tonumber(o[1]) or 0), 255)), 8 }
        rec[#rec + 1] = { math.max(0, math.min(math.floor(tonumber(o[2]) or 0), 255)), 8 }
    end
    Push(rec)
end
-- tout ce qu'on sait du groupe, renvoyé à l'app (envoi complet, et quand le groupe change : les places bougent)
local function ForwardAll(full)
    inFull = full and true or false
    local QL = NS("C_QuestLog")
    -- quête répétable reprise depuis : elle est de nouveau au journal, son ancien rendu n'est plus renvoyé
    if full then for i = #myTurned, 1, -1 do if QL and R(QL.IsOnQuest, myTurned[i]) then table.remove(myTurned, i) end end end
    if full then for _, qid in ipairs(myTurned) do Push({ { 7, 3 }, { 3, 2 }, { 0, 2 }, { 1, 2 }, { qid, 20 } }) end end
    for k, u in ipairs(GroupUnits()) do
        Push({ { 7, 3 }, { 3, 2 }, { k - 1, 2 }, { 0, 2 } })
        for qid, q in pairs(peers[R(UnitGUID, u) or ""] or {}) do ForwardQuest(k - 1, qid, q) end
    end
    inFull = false
end
local function OnPartyMessage(text, sender)
    local who = (Ambiguate and R(Ambiguate, sender, "none")) or sender
    if type(who) ~= "string" or who == "" or R(UnitIsUnit, who, "player") or Short(who) == Short(R(UnitName, "player")) then return end
    local slot, guid = SlotOf(who)
    if not slot or not guid then return end
    local P = peers[guid] or {}
    peers[guid] = P
    local count = 0
    for _ in pairs(P) do count = count + 1 end
    if count > 200 then for k in pairs(P) do P[k] = nil end end -- au plus 25 quêtes au journal : au-delà, données anormales
    local kind, body = text:match("^1(%a)|?(.*)$")
    if kind == "H" then
        if GetTime() - snapAt > 5 then snapAt = GetTime() ShareMine(true) else helloLate = true end
    elseif kind == "C" then
        for qid in pairs(P) do P[qid] = nil end
        Push({ { 7, 3 }, { 3, 2 }, { slot, 2 }, { 0, 2 } }) -- pas de réponse ici (sinon chacun relance l'autre) : on répond à « 1H »
    elseif kind == "Q" then
        for part in body:gmatch("[^;]+") do
            local qid, rest = part:match("^(%d+):(.*)$")
            qid = tonumber(qid)
            if qid and qid >= 1 and qid < 1048576 then
                local q
                if rest == "-" then q = { st = (P[qid] and P[qid].st == 3) and 3 or 2, obj = {} }
                else
                    local done = rest:sub(1, 1) == "1"
                    q = { st = done and 1 or 0, obj = {} }
                    for h, n in rest:gmatch(":(%d+)/(%d+)") do
                        if #q.obj >= 7 then break end
                        q.obj[#q.obj + 1] = { math.min(tonumber(h) or 0, 255), math.min(tonumber(n) or 0, 255) }
                    end
                end
                P[qid] = q
                ForwardQuest(slot, qid, q)
            end
        end
    elseif kind == "T" then
        local qid = tonumber(body)
        if qid and qid >= 1 and qid < 1048576 then P[qid] = { st = 3, obj = {} } ForwardQuest(slot, qid, P[qid]) end
    end
end
local pf = CreateFrame("Frame")
if CC and CC.RegisterAddonMessagePrefix then pcall(CC.RegisterAddonMessagePrefix, PREFIX) end
for _, e in ipairs({ "CHAT_MSG_ADDON", "GROUP_ROSTER_UPDATE", "PLAYER_ENTERING_WORLD", "QUEST_LOG_UPDATE", "QUEST_TURNED_IN" }) do pcall(pf.RegisterEvent, pf, e) end
local roster = ""
pf:SetScript("OnEvent", function(_, event, a1, a2, a3, a4)
    if event == "CHAT_MSG_ADDON" then
        if a1 == PREFIX and a3 == "PARTY" and type(a2) == "string" then pcall(OnPartyMessage, a2, a4) end
    elseif event == "QUEST_LOG_UPDATE" then partyDirty = true
    elseif event == "QUEST_TURNED_IN" then
        local qid = tonumber(a1)
        if qid and qid >= 1 and qid < 1048576 then
            if not SendParty("1T|" .. qid) then turnedLate[#turnedLate + 1] = qid end
            Push({ { 7, 3 }, { 3, 2 }, { 0, 2 }, { 1, 2 }, { qid, 20 } })
            myTurned[#myTurned + 1] = qid
            if #myTurned > 30 then table.remove(myTurned, 1) end
        end
        partyDirty = true
    else -- groupe rejoint, changé ou /reload : bonjour, et les places de l'app remises à jour
        local list = {}
        for _, u in ipairs(GroupUnits()) do list[#list + 1] = R(UnitGUID, u) or "?" end
        local sig = table.concat(list, ",")
        if sig ~= roster then
            local before = roster
            roster = sig
            for g in pairs(peers) do if not sig:find(g, 1, true) then peers[g] = nil end end
            pcall(ForwardAll, false)
            if InParty() and (before == "" or GetTime() - helloAt > 10) then helloAt = GetTime() SendParty("1H") ShareMine(true) end
            if not InParty() then mineSent, resendAt, helloLate, turnedLate = {}, nil, false, {} end
        end
    end
end)
C_Timer.NewTicker(2, function()
    local now = GetTime()
    if (resendAt and now >= resendAt) or (helloLate and now - snapAt > 5) then
        resendAt, helloLate, partyDirty, snapAt = nil, false, false, now
        pcall(ShareMine, true)
        local late = turnedLate
        turnedLate = {}
        for _, qid in ipairs(late) do if not SendParty("1T|" .. qid) then turnedLate[#turnedLate + 1] = qid end end
    elseif partyDirty and not resendAt then partyDirty = false pcall(ShareMine, false) end
end)

-- page en cours : remplie depuis la file, envoyée deux fois si elle contient un changement en direct
local cur, curLeft = nil, 0
local function PageRecords(put)
    if not cur then
        cur = {}
        local used, again = 0, false
        while queue[qpos] do
            local rec = queue[qpos]
            local nb = RecBits(rec)
            if used + nb + 3 > FMT.payload then break end -- garde la place du type 0 de fin
            cur[#cur + 1] = rec
            if rec.rep then again = true end
            used = used + nb
            queue[qpos] = nil
            qpos = qpos + 1
        end
        if qpos > qend then queue, qpos, qend = {}, 1, 0 end
        curLeft = again and 2 or 1
    end
    for _, rec in ipairs(cur) do for _, f in ipairs(rec) do put(f[1], f[2]) end end
    curLeft = curLeft - 1
    if curLeft <= 0 then cur = nil end
end

-- Encodage ---------------------------------------------------------------
-- Tables gardées d'une image à l'autre, et seules les cases dont la couleur change sont redessinées
local seq, page, flip = 0, 0, false
local floor = math.floor
local POW = {}
for b = 0, 48 do POW[b] = 2 ^ b end
local FV, FN, nf = {}, {}, 0 -- champs de l'image : valeur, nombre de bits
local colour = {} -- couleur affichée par case (0 à 7)
local BYTE = {} -- octets de l'anneau
local function put(v, n)
    v = floor(tonumber(v) or 0)
    if v < 0 then v = 0 elseif v >= POW[n] then v = POW[n] - 1 end
    nf = nf + 1
    FV[nf], FN[nf] = v, n
end
local function Paint(c, code)
    if colour[c] == code then return end
    colour[c] = code
    cells[c]:SetColorTexture(code >= 4 and 1 or 0, code % 4 >= 2 and 1 or 0, code % 2, 1)
end
local function Encode()
    nf = 0
    -- page de l'image : message > flux (une image sur deux, pour garder la position fraîche) > rotation 1, 2, 3
    local which, fn
    flip = not flip
    if msg then which, fn = 4, PageMessage
    elseif (cur or queue[qpos]) and flip then which, fn = 5, PageRecords
    else
        local rot = #GroupUnits() > 0 and ROT_GROUP or ROT_SOLO
        page = page % #rot + 1
        which, fn = rot[page][1], rot[page][2]
    end
    put(FMT.version, 4)
    put(which, 4)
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
    -- dans une instance, le jeu ne donne pas de position (et parfois la carte de la zone dehors, sans position) :
    -- en donjon ou en raid, on envoie toujours l'identifiant de l'instance (GetInstanceInfo), décalé de 60 000
    local inInst, instType = R(IsInInstance)
    if inInst and (instType == "party" or instType == "raid" or not mapID or mapID == 0) then
        local instID = select(8, R(GetInstanceInfo))
        if type(instID) == "number" and instID > 0 and instID < 5000 then mapID = 60000 + instID x, y = nil, nil end
    end
    put(mapID or 0, 16)
    -- anneau : position 16 fois plus fine, orientation 4 fois ; le bloc garde le millième arrondi
    local fx, fy, ff = 0, 0, 0
    if FMT.ring then
        if x then x = math.floor(x * 16000 + 0.5) fx = x % 16 x = (x - fx) / 16000 end
        if y then y = math.floor(y * 16000 + 0.5) fy = y % 16 y = (y - fy) / 16000 end
        if type(f) == "number" then f = math.floor(f / (2 * math.pi) * 252 + 0.5) % 252 ff = f % 4 f = (f - ff) / 252 * 2 * math.pi end
    end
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
    if FMT.ring then put(fx, 4) put(fy, 4) put(ff, 2) end
    -- page, complétée par des zéros jusqu'à la taille de la charge
    local head = nf
    if not pcall(fn, put) then nf = head end
    local filled = 0
    for i = head + 1, nf do filled = filled + FN[i] end
    while filled < FMT.payload do local n = math.min(16, FMT.payload - filled) put(0, n) filled = filled + n end
    seq = (seq + 1) % (2 ^ FMT.seq)
    put(seq, FMT.seq)
    local sum = 0
    for i = 1, nf do sum = sum + FV[i] end
    put(sum % (2 ^ FMT.check), FMT.check)
    if FMT.ring then -- bits -> octets, poids fort d'abord
        local at, code, k = 0, 0, 0
        for i = 1, nf do
            local v = FV[i]
            for b = FN[i] - 1, 0, -1 do
                code = code * 2 + floor(v / POW[b]) % 2
                k = k + 1
                if k == 8 then BYTE[at], at, code, k = code, at + 1, 0, 0 end
            end
        end
        if k > 0 then BYTE[at], at = code * POW[8 - k], at + 1 end
        for i = at, ring.BYTES - 1 do BYTE[i] = 0 end
        return ring.Paint(BYTE)
    end
    -- bits -> cases : 3 bits par case (rouge, vert, bleu), poids fort d'abord
    local c, code, k = #MARK, 0, 0
    for i = 1, nf do
        local v = FV[i]
        for b = FN[i] - 1, 0, -1 do
            code = code * 2 + floor(v / POW[b]) % 2
            k = k + 1
            if k == 3 then c = c + 1 Paint(c, code) code, k = 0, 0 end
        end
    end
    if k > 0 then Paint(c + 1, code * POW[3 - k]) end
end
-- bande remise en route : l'app a pu tout manquer, l'état complet repart de zéro
local function Restart()
    queue, qpos, qend, cur, curLeft, msg = {}, 1, 0, nil, 0, nil
    lastFull = -1000
end

-- 5 images par seconde (l'app lit 10 fois par seconde : chaque image est vue au moins une fois)
local elapsed, scanAt, bagsDirty, questsDirty, skillsDirty = 0, 0, true, true, true
local function OnUpdate(_, dt)
    if not FMT then return end -- pas encore construite (avant la connexion du perso)
    elapsed = elapsed + dt
    if elapsed < 0.2 then return end
    elapsed = 0
    if not msg then
        local now = GetTime()
        if now - lastFull > 30 then -- envoi complet : toutes les 30 secondes (rattrape une image perdue)
            lastFull, gen = now, (gen + 1) % 16
            pcall(ScanBags, true) pcall(ScanQuests, true) pcall(ScanSkills, true) pcall(ForwardAll, true)
            bagsDirty, questsDirty = false, false
        elseif now - scanAt > 0.5 then
            scanAt = now
            if bagsDirty then bagsDirty = false pcall(ScanBags, false) end
            if questsDirty then questsDirty = false pcall(ScanQuests, false) end
            if skillsDirty then skillsDirty = false pcall(ScanSkills, false) end
        end
    end
    Encode()
end

-- Affiche l'anneau ou le bloc, selon le choix du menu
local previewOn, moving = false, false
local function ShowStrip()
    if not FMT then return end
    local before = FMT
    PickFormat()
    local on = (BigiToolsDB or {}).live ~= false or previewOn or moving
    local cur = FMT.ring and ring.frame or strip
    if on and (before ~= FMT or not cur:IsShown()) then Restart() end
    strip:SetShown(on and not FMT.ring)
    if ring then
        local show = on and FMT.ring and true or false
        if show or ring.frame:IsShown() then ring.Show(show) end
    end
end
-- Bloc posé faute de place pour l'anneau (minicarte agrandie ou au bord) : l'anneau revient dès qu'il tient de nouveau.
local retour = 0
strip:SetScript("OnUpdate", function(_, dt)
    OnUpdate(_, dt)
    retour = retour + dt
    if retour < 2 then return end
    retour = 0
    if FMT and WantRing() then ShowStrip() if FMT.ring then SaveGeo() end end
end)
if ring then
    local tick, beat = 0, 0
    ring.frame:SetScript("OnUpdate", function(_, dt)
        ring.Animate(dt)
        OnUpdate(_, dt)
        -- icônes et boutons arrivés après coup, minicarte agrandie : remis en ordre
        tick = tick + dt
        if tick < 1 then return end
        tick, beat = 0, beat + 1
        if ring.Changed() then ShowStrip() SaveGeo() elseif beat < 10 or beat % 5 == 0 then pcall(ring.Clear) end
    end)
end

local ev = CreateFrame("Frame")
ev:RegisterEvent("PLAYER_LOGIN")
pcall(ev.RegisterEvent, ev, "PLAYER_ENTERING_WORLD")
pcall(ev.RegisterEvent, ev, "PLAYER_LOGOUT")
ev:RegisterEvent("UI_SCALE_CHANGED")
ev:RegisterEvent("DISPLAY_SIZE_CHANGED")
ev:RegisterEvent("BAG_UPDATE_DELAYED")
ev:RegisterEvent("QUEST_LOG_UPDATE")
ev:RegisterEvent("UNIT_QUEST_LOG_CHANGED")
for _, e in ipairs({ "SKILL_LINES_CHANGED", "CHAT_MSG_SKILL", "LEARNED_SPELL_IN_TAB", "LEARNED_SPELL_IN_SKILL_LINE", "NEW_RECIPE_LEARNED" }) do pcall(ev.RegisterEvent, ev, e) end -- selon le client, certains n'existent pas
ev:SetScript("OnEvent", function(_, event, arg1)
    if event == "BAG_UPDATE_DELAYED" then bagsDirty = true return end
    if event == "QUEST_LOG_UPDATE" or event == "UNIT_QUEST_LOG_CHANGED" then questsDirty = true return end
    if event == "SKILL_LINES_CHANGED" or event == "CHAT_MSG_SKILL" then skillsDirty = true return end
    if event == "LEARNED_SPELL_IN_TAB" or event == "LEARNED_SPELL_IN_SKILL_LINE" or event == "NEW_RECIPE_LEARNED" then SpellLearned(arg1) return end
    if event == "PLAYER_LOGIN" then Build() end
    if not FMT then return end
    if event == "PLAYER_LOGOUT" then SaveGeo() return end -- minicarte déplacée pendant la partie : l'app saura où regarder
    Rescale()
    Place()
    ShowStrip()
    SaveGeo()
end)

-- Déplacement de la colonne (depuis le menu) : poignée bien visible, glisser-déposer, position gardée
local handle = CreateFrame("Frame", nil, strip, "BackdropTemplate")
handle:SetPoint("TOPLEFT", -6, 6)
handle:SetPoint("BOTTOMRIGHT", 6, -6)
handle:SetBackdrop({ edgeFile = "Interface\\Buttons\\WHITE8X8", edgeSize = 2 })
handle:SetBackdropBorderColor(1, 0.82, 0, 1)
handle:Hide()
local handleText = handle:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
handleText:SetPoint("TOPRIGHT", handle, "TOPLEFT", -8, 0)
handleText:SetJustifyH("RIGHT")
handleText:SetText("Colonne BigiTools\nglisser pour déplacer")
strip:SetMovable(true)
strip:SetClampedToScreen(true)
strip:RegisterForDrag("LeftButton")
strip:SetScript("OnDragStart", function(self) if handle:IsShown() then self:StartMoving() end end)
strip:SetScript("OnDragStop", function(self)
    self:StopMovingOrSizing()
    BigiToolsDB = BigiToolsDB or {}
    BigiToolsDB.livePos = { left = math.floor(self:GetLeft() + 0.5), top = math.floor(self:GetTop() + 0.5) }
    Place()
    SaveGeo()
end)

-- API pour le menu (Options.lua) et /bt (Guide.lua)
BigiToolsLive = {
    -- envoie un texte à l'app par la bande (renvoie false si la bande est coupée)
    Send = function(text)
        if not Visible() then return false end
        text = tostring(text or ""):sub(1, MSG_MAX)
        local bytes = { text:byte(1, -1) }
        local parts = math.max(1, math.ceil(#bytes / 9))
        local order = {}
        for pass = 1, 2 do for p = 0, parts - 1 do order[#order + 1] = p end end
        msgId = msgId % 63 + 1
        msg = { id = msgId, bytes = bytes, parts = parts, order = order, pos = 1 }
        return true, parts
    end,
    Toggle = function(on)
        BigiToolsDB = BigiToolsDB or {}
        if on == nil then on = BigiToolsDB.live == false end
        BigiToolsDB.live = on and true or false
        ShowStrip()
        return BigiToolsDB.live
    end,
    -- mode déplacement : la colonne devient attrapable et entourée d'un cadre
    SetMoving = function(on)
        if not FMT then return end
        moving = on and not FMT.ring -- l'anneau suit la minicarte : rien à déplacer
        strip:EnableMouse(moving)
        handle:SetShown((on and true or false) or previewOn)
        handleText:SetText(on and "Colonne BigiTools\nglisser pour déplacer" or "Bloc BigiTools")
        ShowStrip()
    end,
    ResetPosition = function()
        if BigiToolsDB then BigiToolsDB.livePos = nil end
        Place()
        SaveGeo()
    end,
    Shape = function() return COLS end,
    -- "anneau" ou "bloc" ; renvoie ce qui est vraiment affiché
    SetMode = function(mode)
        BigiToolsDB = BigiToolsDB or {}
        BigiToolsDB.liveMode = mode == "bloc" and "bloc" or nil
        ShowStrip()
        SaveGeo()
        return FMT and FMT.ring and "anneau" or "bloc"
    end,
    Mode = function() return FMT and FMT.ring and "anneau" or "bloc" end,
    -- forme changée dans le menu : redessinée tout de suite (l'app essaie toutes les formes : la lecture continue)
    SetShape = function(cols)
        cols = ({ [2] = 2, [4] = 4, [8] = 8, [15] = 15 })[tonumber(cols)]
        if not cols or not FMT then return end
        BigiToolsDB = BigiToolsDB or {}
        BigiToolsDB.liveCols = cols
        COLS = cols
        Layout()
        Place()
        SaveGeo()
    end,
    -- cadre doré autour du bloc tant que le menu est ouvert (aperçu de la place prise)
    SetPreview = function(on)
        if not FMT then return end
        previewOn = on and true or false
        handle:SetShown(previewOn or moving)
        ShowStrip()
    end,
}
