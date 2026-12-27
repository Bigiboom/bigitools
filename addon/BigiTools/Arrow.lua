-- BigiTools : flèche et consignes du guide en jeu (l'étape vient de Steps.lua, le guide de Plan.lua, écrit par l'app).
--   flèche : direction à chaque image (position et orientation lues dans le jeu : aucun délai), verte dans l'axe, rouge à l'opposé
--   dessous : distance, ce qu'il y a à faire (compteurs en direct), et la suite
--   souris dessus : tout le détail, boutons « Fait » et « Retour » ; glisser = déplacer
--   /bt guide : afficher / cacher ; réglages dans /bigitools
-- Donjons : le jeu n'y donne pas la position, il reste les consignes sans la flèche.

local S = BigiToolsSteps
local issecret = (type(issecretvalue) == "function") and issecretvalue or function() return false end
local atan2 = math.atan2 or function(y, x) return math.atan(y, x) end
local pi, floor, sqrt, min, max, abs, cos, sin = math.pi, math.floor, math.sqrt, math.min, math.max, math.abs, math.cos, math.sin
local function DB() BigiToolsDB = BigiToolsDB or {} return BigiToolsDB end
local function say(msg) print("|cff9f7fffBigiTools|r " .. msg) end

-- position du joueur : continent, nord, ouest (yards) ; nil si le jeu la cache
local function Where()
    if type(UnitPosition) ~= "function" then return end
    local ok, x, y, _, c = pcall(UnitPosition, "player")
    if not ok or issecret(x) or issecret(y) or issecret(c) or type(x) ~= "number" or type(y) ~= "number" or not c then return end
    return x, y, c
end
local function Facing()
    if type(GetPlayerFacing) ~= "function" then return end
    local ok, f = pcall(GetPlayerFacing)
    if ok and not issecret(f) and type(f) == "number" then return f end
end

---------------------------------------------------------------------------
-- Cadre
---------------------------------------------------------------------------
local WIDTH = 270
-- couleurs des textes ; BigiUI les remplace par les siennes (BigiToolsGuide.Style)
local COL = { titre = "ffd100", gris = "aaaaaa", fait = "55ff55", alerte = "ffaa33", compte = "ffffff" }
local skin
local f = CreateFrame("Frame", "BigiToolsGuideFrame", UIParent)
f:SetSize(WIDTH, 120)
f:SetPoint("TOP", UIParent, "TOP", 0, -150)
f:SetFrameStrata("MEDIUM")
f:SetClampedToScreen(true)
f:SetMovable(true)
f:EnableMouse(true)
f:RegisterForDrag("LeftButton")
f:Hide()
-- Flèche « Anneau » (images : engine\tools\make-arrow.mjs) : anneau fixe et discret ; ce qui tourne (arc sur l'anneau, pointe
-- dehors, chevron au centre) prend la couleur de la direction (vert = droit devant, rouge = derrière) ; son halo forcit dans l'axe.
local SIZE = 64
local arrow = f:CreateTexture(nil, "ARTWORK", nil, 1) -- partie qui tourne
arrow:SetTexture("Interface\\AddOns\\BigiTools\\Arrow")
arrow:SetSize(SIZE, SIZE)
arrow:SetPoint("TOP", 0, 0)
local parts = {} -- calques autour ; absents (jeu pas relancé) : la partie qui tourne seule
local function Part(file, sub)
    local t = f:CreateTexture(nil, "ARTWORK", nil, sub)
    if t:SetTexture("Interface\\AddOns\\BigiTools\\" .. file) == false then t:Hide() return nil end
    t:SetSize(SIZE, SIZE)
    t:SetPoint("CENTER", arrow, "CENTER")
    parts[#parts + 1] = { t = t }
    return t
end
Part("ArrowRing", -2)
local glow = Part("ArrowGlow", -1)
local function ShowCompass(v) arrow:SetShown(v) for _, p in ipairs(parts) do p.t:SetShown(v) end end
local function Text(font, r, g, b)
    local t = f:CreateFontString(nil, "ARTWORK", font)
    t:SetWidth(WIDTH)
    t:SetJustifyH("CENTER")
    t:SetTextColor(r, g, b)
    t:SetShadowOffset(1, -1)
    t:SetShadowColor(0, 0, 0, 1)
    return t
end
local dist = Text("GameFontHighlight", 1, 1, 1)
dist:SetPoint("TOP", arrow, "BOTTOM", 0, -2)
local LINES = 4
local lines = {}
for i = 1, LINES do
    lines[i] = Text(i == 1 and "GameFontNormal" or "GameFontHighlightSmall", 1, i == 1 and 0.82 or 1, i == 1 and 0 or 1)
    if lines[i].SetMaxLines then lines[i]:SetMaxLines(2) end
end
local nextLine = Text("GameFontHighlightSmall", 0.7, 0.7, 0.7)
if nextLine.SetMaxLines then nextLine:SetMaxLines(2) end

local function Button(label, w)
    local b = CreateFrame("Button", nil, f, "UIPanelButtonTemplate")
    b:SetSize(w, 20)
    b:SetText(label)
    b:SetAlpha(0)
    return b
end
local bBack, bDone = Button("Retour", 70), Button("Fait", 70) -- remplacés par Style
bBack:SetPoint("TOPLEFT", 0, -4)
bDone:SetPoint("TOPRIGHT", 0, -4)

---------------------------------------------------------------------------
-- Contenu
---------------------------------------------------------------------------
local state, lastKey, route, dirty, lastTick = nil, nil, nil, true, 0
-- guillemets collés à leur mot : jamais seuls au bout ou au début d'une ligne
local function Glue(s) return (s:gsub("« ", "«\194\160"):gsub(" »", "\194\160»")) end
local function Say(l)
    local t = l.text
    if l.need and l.have and l.need ~= 0 and not t:find("%d+%s*/%s*%d+") then
        t = ("%s |cff%s%s/%s%s|r"):format(t, l.have >= l.need and COL.fait or COL.compte, l.have, l.need, l.unit or "")
    end
    return t
end
local function Layout()
    local arrowOnly = DB().guideArrowOnly
    local prev, y = dist, 0
    if arrow:IsShown() then dist:ClearAllPoints() dist:SetPoint("TOP", arrow, "BOTTOM", 0, -2) else dist:ClearAllPoints() dist:SetPoint("TOP", 0, -26) end
    local shown = {}
    if state and state.finished then
        lines[1]:SetText(Glue(("Guide « %s » terminé."):format(state.guide)))
        shown[1] = lines[1]
        nextLine:SetText("Suite à choisir dans BigiTools, puis /reload.")
        shown[2] = nextLine
    elseif state and not arrowOnly then
        local all = {}
        for _, l in ipairs(state.lines) do all[#all + 1] = Say(l) end
        for _, l in ipairs(state.also) do all[#all + 1] = "|cff" .. COL.gris .. "En chemin :|r " .. Say(l) end
        local n = min(#all, LINES)
        for i = 1, n do
            lines[i]:SetText(Glue(i == LINES and #all > LINES and ("|cff" .. COL.gris .. "… et %d autres (survol)|r"):format(#all - LINES + 1) or all[i]))
            shown[#shown + 1] = lines[i]
        end
        if state.next and state.next ~= state.lines[1].text then nextLine:SetText(Glue("Ensuite : " .. state.next)) shown[#shown + 1] = nextLine end
    end
    for i = 1, LINES do lines[i]:SetShown(false) end
    nextLine:SetShown(false)
    for _, t in ipairs(shown) do
        t:ClearAllPoints()
        t:SetPoint("TOP", prev, "BOTTOM", 0, -(skin and skin.gap or 3))
        t:SetShown(true)
        y = y + (t:GetStringHeight() or 12) + (skin and skin.gap or 3)
        prev = t
    end
    f:SetHeight((arrow:IsShown() and SIZE + 2 or 26) + (skin and dist:GetStringHeight() or 16) + y)
    if skin and skin.layout then skin.layout(#shown > 0 and prev or dist, arrow:IsShown()) end
end

-- bouton « Cibler » (Guide.lua) : le PNJ de l'étape, à son approche
local function Target(d)
    if not BigiToolsTarget then return end
    local npc = state and state.lines and state.lines[1] and state.lines[1].npc
    if npc and d and d < 80 and not DB().guideNoTarget then BigiToolsTarget.Set(npc) else BigiToolsTarget.Clear() end
end

-- écran de chargement : niveau, XP et journal peuvent être vides, une étape serait validée à tort
local loading = false
local function Refresh()
    if loading then return end
    lastTick, dirty = GetTime(), false
    local x, y, c = Where()
    local ok, r = pcall(S.Tick, GetTime(), x and { c = c, X = x, Y = y } or nil)
    if not ok then DB().guideError = { t = time(), err = tostring(r) } return end
    state = r
    -- guide suivi par BigiUI : ni flèche, ni tracé ici
    if type(BigiUI) == "table" and BigiUI.GuideActif and BigiUI.GuideActif() then state, r = nil, nil end
    local on = r and not DB().noGuide
    f:SetShown(on and true or false)
    if not on then Target(nil) return end
    local t = r.target
    local key = (r.i or "fin") .. (t and (":" .. floor(t.X) .. ":" .. floor(t.Y)) or "")
    if key ~= lastKey then lastKey = key route = S.Route(r.route) end
    Layout()
end

-- Chemin calculé ici même, depuis la position du joueur (Nav.lua) : il remplace celui de l'app dès qu'il est prêt.
-- Recalculé quand le joueur s'en écarte ou passe derrière un mur (au plus une fois par seconde).
-- Le calcul avance par tranches de quelques millisecondes à chaque image, et s'arrête en combat.
-- hors du chemin : mètres et secondes avant d'en recalculer un ; millisecondes de calcul par image (un chemin court en demande une cinquantaine)
local OFF, OFF_SECS, SLICE = 35, 1.5, 3
-- Un calcul léger est refait dès douze mètres d'écart, au plus toutes les quatre secondes : la flèche ne ramène pas à un ancien tracé.
local PRES, LEGER = 12, 150
local live = {}
local impasses = {} -- cibles sans chemin à pied, et d'où : la flèche y cherche un portail ou un vol au lieu d'aller droit dans le mur
-- Oubliées au bout de deux minutes : l'échec venait parfois d'un étage mal reconnu.
local function lieu(t) return t.c .. ":" .. floor(t.X) .. ":" .. floor(t.Y) end
local function sansChemin(t, x, y) local i = impasses[lieu(t)] return i and GetTime() - i.t < 120 and (x - i.x) ^ 2 + (y - i.y) ^ 2 < 200 * 200 or false end
local stats = {} -- dernier calcul : « /bigitools chemin »
-- journal de la flèche, gardé dans la sauvegarde (BigiToolsDB.navLog, 80 lignes) : ce qu'elle a calculé, suivi, raté
local function Log(ev, ...)
    local db = DB()
    local l = db.navLog or {}
    db.navLog = l
    local parts = { date("%H:%M:%S"), ev }
    for i = 1, select("#", ...) do local v = select(i, ...) parts[#parts + 1] = type(v) == "number" and ("%.0f"):format(v) or tostring(v) end
    l[#l + 1] = table.concat(parts, " ")
    while #l > 80 do table.remove(l, 1) end
end
local function Explored(job) return job and job.n or 0 end -- cases explorées par un calcul
local vuCont, vuX, vuY
-- réponses gardées tant que le joueur n'a pas bougé d'un demi-mètre, une seconde au plus : la flèche les redemande à chaque image
local vus, vusX, vusY, vusA = {}, 0, 0, 0
local function voit(X, Y, Z)
    if (vuX - vusX) ^ 2 + (vuY - vusY) ^ 2 > 0.25 or GetTime() - vusA > 1 then wipe(vus) vusX, vusY, vusA = vuX, vuY, GetTime() end
    local k = X + Y * 65536 + floor(Z or 0) * 4294967296
    local r = vus[k]
    if r == nil then
        local ok, v = pcall(BigiToolsNav.vue, vuCont, vuX, vuY, X, Y, Z, true)
        r = not ok or v
        vus[k] = r
    end
    return r
end
local function Vue(c, x, y) if BigiToolsNav and BigiToolsNav.vue then vuCont, vuX, vuY = c, x, y return voit end end
local function Drive(x, y, c, t)
    local N = BigiToolsNav
    if not N or not t or not x or c ~= t.c or DB().guideNoLivePath then return end
    if InCombatLockdown and InCombatLockdown() then return end
    if (UnitOnTaxi and UnitOnTaxi("player")) or (IsFlying and IsFlying()) then return end -- en vol : rien à marcher
    if live.cont and live.cont ~= c and N.forget then N.forget(live.cont) end -- continent quitté : sa mémoire est rendue
    local key = floor(t.X) .. ":" .. floor(t.Y)
    if live.key ~= key then live = { key = key, cont = c, fails = 0 } end
    live.cont = c
    local now = GetTime()
    if live.job and now - (live.job.vu or now) > 5 then live.job, live.off = nil, live.rt ~= nil end -- suspendu par un combat : repris d'ici, pas de l'ancienne place
    if not live.job then
        if live.rt and not live.off then return end
        if live.at and now - live.at < 1 then return end
        -- après un échec : nouvel essai de plus en plus espacé (5 s, 10 s… 2 min), ou tout de suite après 200 m
        if live.failAt and live.fx then
            local moved = sqrt((x - live.fx) ^ 2 + (y - live.fy) ^ 2)
            if moved > 200 then live.fails = 0
            elseif now - live.failAt < min(120, 5 * 2 ^ max(0, (live.fails or 1) - 1)) then return end
        end
        if not N.ensure(c) then
            if not live.noMaps then live.noMaps = true Log("cartes absentes", c, N.loadError or "") end
            return
        end
        live.des = live.des or now
        if N.cherche and N.cherche(c) and now - live.des < 2 then return end
        live.des = nil
        if live.off then Log("hors du chemin, recalcul", floor(x), floor(y)) end
        live.at, live.off, live.offSince = now, false, nil
        local mapID = C_Map and C_Map.GetBestMapForUnit and C_Map.GetBestMapForUnit("player")
        local ok, job, why = pcall(N.job, c, x, y, t.X, t.Y, { horde = UnitFactionGroup("player") == "Horde", mapFrom = mapID })
        if not ok or not job then
            Log("pas de calcul", floor(x), floor(y), "->", floor(t.X), floor(t.Y), ok and tostring(why) or tostring(job))
            live.failAt, live.fx, live.fy, live.fails, live.off = now, x, y, (live.fails or 0) + 1, live.rt ~= nil
            return
        end
        Log("calcul", floor(x), floor(y), "->", floor(t.X), floor(t.Y), sqrt((x - t.X) ^ 2 + (y - t.Y) ^ 2), "m")
        live.job, live.cpu, live.t0 = job, 0, now
    end
    local clock = debugprofilestop
    local start = clock and clock()
    repeat
        local ok, w, why = pcall(live.job.step, live.job, 300)
        if not ok then live.job, live.failAt, live.fx, live.fy, live.fails, live.off = nil, now, x, y, (live.fails or 0) + 1, live.rt ~= nil DB().guideError = { t = time(), err = "chemin : " .. tostring(w) } Log("erreur", tostring(w)) return end
        if w then
            stats = { cpu = live.cpu + (clock and clock() - start or 0), secs = now - live.t0, nodes = Explored(live.job), yards = w.yards, turns = #w.pts - 2, at = time() }
            live.cout = stats.cpu
            Log("chemin", stats.yards, "m", stats.turns, "virages", stats.nodes, "cases", stats.cpu, "ms", ("%.1f s"):format(stats.secs))
            local pts = {}
            for i = 1, #w.pts - 1 do pts[i] = w.pts[i] end -- sans la cible : la flèche la vise au bout du chemin
            live.rt, live.job, live.depart = S.Route(pts), nil, w.depart
            live.off, live.failAt, live.fails, impasses[lieu(t)] = false, nil, 0, nil
            return
        end
        if why ~= "busy" then if why == N.SANS then impasses[lieu(t)] = { x = x, y = y, t = now } end stats = { fail = why, at = time() } Log("échec", tostring(why)) live.job, live.failAt, live.fx, live.fy, live.fails, live.off = nil, now, x, y, (live.fails or 0) + 1, live.rt ~= nil return end
    until not clock or clock() - start > (live.rt and SLICE / 2 or SLICE) -- une route est déjà affichée : rien ne presse
    if clock then live.cpu = live.cpu + clock() - start end
end
-- « /bigitools chemin » : où en est le calcul en jeu, ce qu'il a coûté
function BigiToolsArrowNav()
    local N = BigiToolsNav
    local out = {}
    local c = select(4, UnitPosition("player"))
    out[#out + 1] = ("cartes de ce continent : %s"):format(N and c and BigiToolsNavData and BigiToolsNavData[c] and "chargées" or "absentes (BigiTools_Nav_* non écrits par l'app)")
    if live.job then out[#out + 1] = ("calcul en cours : %d cases explorées, %.0f ms de calcul"):format(floor(Explored(live.job)), live.cpu or 0) end
    if stats.fail then out[#out + 1] = "dernier calcul : échec (" .. tostring(stats.fail) .. ")"
    elseif stats.at then out[#out + 1] = ("dernier calcul : %d m, %d virages ; %d cases explorées en %.0f ms de calcul, sur %.1f s"):format(floor(stats.yards), stats.turns, stats.nodes, stats.cpu, stats.secs) end
    out[#out + 1] = ("chemin suivi : %s"):format(live.rt and "calculé en jeu" or route and "préparé par l'app" or "aucun (tout droit)")
    local upd = UpdateAddOnMemoryUsage or (C_AddOns and C_AddOns.UpdateAddOnMemoryUsage)
    local get = GetAddOnMemoryUsage or (C_AddOns and C_AddOns.GetAddOnMemoryUsage)
    if upd and get then
        pcall(upd)
        local ok, a = pcall(get, "BigiTools")
        local ok2, b = pcall(get, N and c and N.ADDONS[c] or "")
        out[#out + 1] = ("mémoire : BigiTools %.1f Mo, cartes %.1f Mo"):format((ok and a or 0) / 1024, (ok2 and b or 0) / 1024)
    end
    return out
end

-- Tracé sur la minicarte : le chemin que suit la flèche, du joueur à la cible (« /bigitools minicarte » pour le couper)
-- Largeur de la minicarte en mètres selon le zoom (dehors / dedans), comme les addons de repères du jeu.
local MM_OUT = { [0] = 466 + 2 / 3, 400, 333 + 1 / 3, 266 + 2 / 3, 200, 133 + 1 / 3 }
local MM_IN = { [0] = 300, 240, 180, 120, 80, 50 }
local trail, mmLines, mmAt, mmErr = nil, {}, 0, false
local mmDots = {} -- points d'apparition de la zone de chasse
local function MiniLine(i)
    local l = mmLines[i]
    if not l then
        l = Minimap:CreateLine(nil, "OVERLAY", nil, 7)
        l:SetThickness(3)
        local t = skin and skin.trail or { 1, 0.82, 0.2 }
        l:SetColorTexture(t[1], t[2], t[3], 0.9)
        mmLines[i] = l
    end
    return l
end
-- morceau du segment a-b dans le disque de rayon r (centre 0, 0), ou nil
local function Clip(ax, ay, bx, by, r)
    local inA, inB = ax * ax + ay * ay <= r * r, bx * bx + by * by <= r * r
    if inA and inB then return ax, ay, bx, by end
    local dx, dy = bx - ax, by - ay
    local A = dx * dx + dy * dy
    if A < 1e-6 then return nil end
    local B, Cc = 2 * (ax * dx + ay * dy), ax * ax + ay * ay - r * r
    local disc = B * B - 4 * A * Cc
    if disc <= 0 then return nil end
    local q = sqrt(disc)
    local s0, s1 = max(0, (-B - q) / (2 * A)), min(1, (-B + q) / (2 * A))
    if s0 >= s1 then return nil end
    return ax + dx * s0, ay + dy * s0, ax + dx * s1, ay + dy * s1
end
function BigiToolsArrowMinimap()
    local n = 0
    if trail and Minimap and Minimap.CreateLine and Minimap:IsVisible() and not DB().guideNoMinimapPath then
        local pts = S.Trail(trail.p, trail.t, trail.rt)
        local yards = ((IsIndoors and IsIndoors()) and MM_IN or MM_OUT)[Minimap:GetZoom() or 0] or MM_OUT[0]
        local R = Minimap:GetWidth() / 2
        local k = R / (yards / 2)
        local f = (GetCVar and GetCVar("rotateMinimap") == "1") and Facing() or 0
        local cs, sn = cos(-f), sin(-f)
        local px, py = trail.p.X, trail.p.Y
        -- monde -> minicarte : nord en haut, ouest à gauche ; minicarte qui tourne : regard du joueur en haut
        local function scr(X, Y) local sx, sy = -(Y - py) * k, (X - px) * k return sx * cs - sy * sn, sx * sn + sy * cs end
        local lim = R - 3
        local ax, ay = scr(pts[1][1], pts[1][2])
        for i = 2, #pts do
            local bx, by = scr(pts[i][1], pts[i][2])
            local x1, y1, x2, y2 = Clip(ax, ay, bx, by, lim)
            if x1 then
                n = n + 1
                local l = MiniLine(n)
                l:SetStartPoint("CENTER", Minimap, x1, y1)
                l:SetEndPoint("CENTER", Minimap, x2, y2)
                l:Show()
            end
            if bx * bx + by * by > lim * lim * 4 then break end -- le reste est hors de la minicarte
            ax, ay = bx, by
        end
        -- zone de chasse : un point par lieu d'apparition des mobs de l'objectif
        local nd = 0
        for _, m in ipairs(state and state.mz or {}) do
            local p = m.p
            for k = 1, #p - 1, 2 do
                local sx, sy = scr(p[k], p[k + 1])
                if sx * sx + sy * sy <= lim * lim and nd < 150 then
                    nd = nd + 1
                    local dot = mmDots[nd]
                    if not dot then
                        dot = Minimap:CreateTexture(nil, "OVERLAY", nil, 6)
                        dot:SetSize(5, 5)
                        dot:SetColorTexture(1, 0.35, 0.3, 0.9)
                        mmDots[nd] = dot
                    end
                    dot:ClearAllPoints()
                    dot:SetPoint("CENTER", Minimap, "CENTER", sx, sy)
                    dot:Show()
                end
            end
        end
        for i = nd + 1, #mmDots do mmDots[i]:Hide() end
    else
        for i = 1, #mmDots do mmDots[i]:Hide() end
    end
    for i = n + 1, #mmLines do mmLines[i]:Hide() end
    return n
end

-- Tracé sur la grande carte : le même chemin (« /bigitools carte » pour le couper).
-- Un cadre à nous, créé sans parent puis posé sur la toile de la carte : il s'affiche et se cache avec elle, et rien n'est écrit
-- dans la carte de Blizzard (l'interface manette de Forever la lit ; une valeur d'addon y ferait bloquer ses actions, cf. Polestar,
-- Nav/MapCanvas.lua). Ses lignes sont en unités de la toile : leur épaisseur est corrigée du zoom.
local wmLayer, wmLines, wmAt, wmVec, wmErr = nil, {}, 0, nil, false
local wmDots = {} -- points d'apparition de la zone de chasse
local lastTrail -- dernier chemin suivi (la flèche peut être cachée pendant que la carte est ouverte)
local viaCur -- autre continent : passage choisi (Paint)
-- OpenMap (carte assemblée de tout Azeroth) : ses images recouvrent la toile ; on place les points avec son API et on passe au-dessus
-- de ses images (OpenMapAPI.CanvasFromWorldPos, ArtTopLevel ; voir OpenMap\API.lua)
local function Stitched()
    local A = OpenMapAPI
    if not (A and A.IsStitched) then return false end
    local ok, on = pcall(A.IsStitched)
    return ok and on and true or false
end
local function MapPos(c, X, Y, mapID, stitched)
    if stitched then
        local ok, x, y = pcall(OpenMapAPI.CanvasFromWorldPos, c, X, Y)
        if ok and x and y then return x, y end
        return nil
    end
    wmVec = wmVec or (CreateVector2D and CreateVector2D(0, 0)) or {}
    wmVec.x, wmVec.y = X, Y
    local ok, m, pos = pcall(C_Map.GetMapPosFromWorldPos, c, wmVec, mapID)
    if not ok or m ~= mapID or not pos then return nil end
    if pos.GetXY then return pos:GetXY() end
    return pos.x, pos.y
end
local function MapLine(i)
    local l = wmLines[i]
    if not l then
        l = wmLayer:CreateLine(nil, "OVERLAY", nil, 7)
        l:SetColorTexture(1, 0.82, 0.2, 0.95)
        wmLines[i] = l
    end
    return l
end
-- OpenMap : quelle carte est à l'écran (« stitched », « pad » : vue manette, false) ; sa vue combat n'offre aucune accroche
local function OMShowing()
    local A = OpenMapAPI
    if not (A and A.Showing) then return nil end
    local ok, v = pcall(A.Showing)
    return ok and v or nil
end
-- chemin suivi, depuis la position actuelle (la flèche peut ne plus être dessinée pendant que la carte est ouverte)
local function CurrentTrail(sol)
    if not (state and state.target) or DB().noGuide or DB().guideNoMapPath and not sol then return nil end
    local tr = lastTrail
    local px, py, pc = Where()
    return tr and px and pc == tr.t.c and { rt = tr.rt, t = tr.t, p = { X = px, Y = py } } or nil
end
-- Carte de BigiUI (addon BIGILUA) : elle remplace celle du jeu et dessine elle-même le chemin reçu par BigiUI.Trace.
-- Envoi à l'ouverture de la carte puis à chaque changement (une table neuve à chaque fois) ; effacé même carte fermée.
local uiSent -- signature du dernier envoi ; nil = rien d'affiché
-- Guide affiché mais terminé : BigiUI peut de nouveau mener vers les quêtes suivies.
function BigiToolsGuideFini() return state and state.finished and true or false end
function BigiToolsArrowBigiUI()
    local U = BigiUI
    if type(U) ~= "table" or U.api ~= 1 or not U.Trace or not U.CarteVisible then return end
    local sol = U.VeutTrace and U.VeutTrace() or false -- la traînée au sol suit le même itinéraire, carte fermée ou chemin sur la carte coupé
    local tr = CurrentTrail(sol)
    if not tr then
        if uiSent then uiSent = nil U.Trace("bigitools") end
        return
    end
    local ouverte = U.CarteVisible()
    if not ouverte and (not sol or InCombatLockdown and InCombatLockdown()) then return end
    local t = tr.t
    local via = viaCur and not viaCur.now and viaCur.X == t.X and viaCur.Y == t.Y and viaCur.text
    local name = t.corps and "Votre corps" or via or (state.lines and state.lines[1] and state.lines[1].text) or state.guide
    local pas = ouverte and 1 or 20 -- carte fermée, le même chemin sert vingt mètres : BigiUI y retrouve la place du joueur
    local sig = table.concat({ t.c, t.X, t.Y, floor(tr.p.X / pas), floor(tr.p.Y / pas), tostring(tr.rt), ouverte and tr.rt and tr.rt.e or 0, ouverte and tr.rt and tr.rt.jx or 0, tostring(DB().guideNoMapPath), tostring(state.mz), name or "" }, ":")
    if sig == uiSent then return end
    local dots = {}
    for _, m in ipairs(state.mz or {}) do for _, v in ipairs(m.p) do dots[#dots + 1] = v end end
    if U.Trace("bigitools", { c = t.c, pts = S.Trail(tr.p, t, tr.rt), points = dots[1] and dots or nil, but = { t.X, t.Y, name }, cache = DB().guideNoMapPath or nil }) then uiSent = sig end
end
function BigiToolsArrowWorldMap()
    local n = 0
    local W = WorldMapFrame
    local tr = CurrentTrail()
    local showing = OMShowing()
    local pad = showing == "pad" and OpenMapAPI.GetPadMap and select(2, pcall(OpenMapAPI.GetPadMap)) or nil
    local canvas = pad or (W and W.GetCanvas and W:GetCanvas())
    if wmLayer and canvas and wmLayer:GetParent() ~= canvas and not (InCombatLockdown and InCombatLockdown()) then
        wmLayer:SetParent(canvas)
        wmLayer:ClearAllPoints()
        wmLayer:SetAllPoints(canvas)
    end
    local combatView = OpenMapAPI and OpenMapAPI.IsStitched and InCombatLockdown and InCombatLockdown() and showing ~= "pad" and canvas and canvas.GetAlpha and canvas:GetAlpha() == 0
    if wmLayer and W and W:IsShown() and tr and C_Map and C_Map.GetMapPosFromWorldPos and not combatView then
        local mapID = W:GetMapID()
        local w, h = canvas:GetWidth(), canvas:GetHeight()
        local scale = (not pad and W.GetCanvasScale and W:GetCanvasScale()) or (canvas.GetScale and canvas:GetScale()) or 1
        local thick = 4 / max(0.05, scale)
        local om = not pad and Stitched()
        if om and OpenMapAPI.ArtTopLevel and not (InCombatLockdown and InCombatLockdown()) then
            local ok, top = pcall(OpenMapAPI.ArtTopLevel)
            if ok and type(top) == "number" and wmLayer:GetFrameLevel() <= top then wmLayer:SetFrameLevel(top + 5) end
        end
        local pts = S.Trail(tr.p, tr.t, tr.rt)
        local ax, ay = MapPos(tr.t.c, pts[1][1], pts[1][2], mapID, om)
        for i = 2, #pts do
            local bx, by = MapPos(tr.t.c, pts[i][1], pts[i][2], mapID, om)
            if ax and bx then
                n = n + 1
                local l = MapLine(n)
                l:SetThickness(thick)
                l:SetStartPoint("TOPLEFT", wmLayer, ax * w, -ay * h)
                l:SetEndPoint("TOPLEFT", wmLayer, bx * w, -by * h)
                l:Show()
            end
            ax, ay = bx, by
        end
        -- zone de chasse : un point par lieu d'apparition des mobs de l'objectif
        local nd, size = 0, 7 / max(0.05, scale)
        for _, m in ipairs(state and state.mz or {}) do
            local p = m.p
            for k = 1, #p - 1, 2 do
                local x, y = MapPos(tr.t.c, p[k], p[k + 1], mapID, om)
                if x and nd < 250 then
                    nd = nd + 1
                    local dot = wmDots[nd]
                    if not dot then
                        dot = wmLayer:CreateTexture(nil, "OVERLAY", nil, 6)
                        dot:SetColorTexture(1, 0.35, 0.3, 0.9)
                        wmDots[nd] = dot
                    end
                    dot:SetSize(size, size)
                    dot:ClearAllPoints()
                    dot:SetPoint("CENTER", wmLayer, "TOPLEFT", x * w, -y * h)
                    dot:Show()
                end
            end
        end
        for i = nd + 1, #wmDots do wmDots[i]:Hide() end
    else
        for i = 1, #wmDots do wmDots[i]:Hide() end
    end
    for i = n + 1, #wmLines do wmLines[i]:Hide() end
    return n
end
local function MapLayer()
    if wmLayer or not WorldMapFrame or not WorldMapFrame.GetCanvas then return end
    local canvas = WorldMapFrame:GetCanvas()
    if not canvas then return end
    wmLayer = CreateFrame("Frame")
    wmLayer:SetParent(canvas)
    wmLayer:SetAllPoints(canvas)
    wmLayer:SetFrameLevel((canvas:GetFrameLevel() or 0) + 500)
    -- dessin piloté par un petit cadre posé sur la fenêtre de la carte (il tourne tant qu'elle est ouverte, quelle que soit la
    -- toile qui porte le tracé : celle du jeu, ou la vue manette d'OpenMap) ; créé sans parent, rien écrit dans la carte
    local drive = CreateFrame("Frame")
    drive:SetParent(WorldMapFrame)
    drive:SetSize(1, 1)
    drive:SetPoint("TOPLEFT")
    drive:SetScript("OnUpdate", function()
        if GetTime() - wmAt < 0.15 then return end
        wmAt = GetTime()
        local ok, err = pcall(BigiToolsArrowWorldMap)
        if not ok and not wmErr then wmErr = true DB().guideError = { t = time(), err = "carte : " .. tostring(err) } Log("erreur carte", tostring(err)) end
    end)
end

-- Fantôme : la flèche mène au corps, revu toutes les deux secondes. La pierre de foyer et les montures ne servent à rien dans cet état.
local corps, corpsAt
local function Corps()
    if not (UnitIsGhost and UnitIsGhost("player")) then corps, corpsAt = nil, nil return nil end
    if corpsAt and GetTime() - corpsAt < 2 then return corps end
    corpsAt = GetTime()
    local ok, m, p = pcall(function()
        local m = C_Map.GetBestMapForUnit("player")
        return m, m and C_DeathInfo.GetCorpseMapPosition(m)
    end)
    if not ok or not p then corps = nil return nil end
    local ok2, c, w = pcall(C_Map.GetWorldPosFromMapPos, m, p)
    if not ok2 or not c or not w then corps = nil return nil end
    local X, Y = w:GetXY()
    if not corps or corps.c ~= c or abs(corps.X - X) > 1 or abs(corps.Y - Y) > 1 then corps = { c = c, X = X, Y = Y, r = 15, corps = true } end
    return corps
end

-- à chaque image : direction et distance seulement (le reste deux fois par seconde)
local shownText, shownA, shownAt
local tickX, tickY -- place du joueur au dernier passage
local viaAt, viaFor, viaX, viaY, viaSans, aimT -- autre continent : passage choisi, et d'où (revu chaque seconde en marchant, toutes les cinq à l'arrêt) ; point réellement visé
local function Paint()
    trail = nil
    local mort = state and Corps()
    local t = mort or state and state.target
    local x, y, c = Where()
    local face = Facing()
    local text, visible, d = "", false, nil
    -- cible loin ou sur un autre continent : la flèche mène à la 1re étape du trajet le plus rapide (Steps.lua S.Via)
    local via
    if mort then viaCur, viaAt = nil, nil end
    if t and x and not mort and S.Via and (c ~= t.c or (x - t.X) ^ 2 + (y - t.Y) ^ 2 > 600 * 600 or sansChemin(t, x, y)) then
        local viaKey = t.c .. ":" .. t.X .. ":" .. t.Y -- la cible est recréée à chaque passage : comparée par sa position
        local sans = sansChemin(t, x, y)
        if not viaAt or viaFor ~= viaKey or viaSans ~= sans or GetTime() - viaAt > ((x - viaX) ^ 2 + (y - viaY) ^ 2 > 25 and 1 or 5) then
            viaAt, viaFor, viaX, viaY, viaSans = GetTime(), viaKey, x, y, sans
            local ok, v = pcall(S.Via, { c = c, X = x, Y = y }, t, state.nt, sans)
            viaCur = ok and v or nil
        end
        via = viaCur
        if via and not via.now then t = { c = via.c, X = via.X, Y = via.Y, r = 15 } end
    end
    aimT = not (via and via.now) and t or nil
    if state and state.finished and not mort then text = ""
    elseif not t then text = ""
    elseif not x then text = "|cff" .. COL.gris .. "Pas de position ici (donjon)|r"
    elseif UnitOnTaxi and UnitOnTaxi("player") then text = "|cff" .. COL.gris .. "En vol|r"
    elseif via and via.now then
        text = "|cff" .. COL.titre .. via.text .. "|r"
        lastTrail = nil -- pierre de foyer, téléportation : plus rien à marcher, ni au sol ni sur la carte
    elseif c ~= t.c then text = "|cff" .. COL.alerte .. "Autre continent|r" .. (state.zone and (" : " .. state.zone) or "")
    else
        local ax, ay, off
        local mine = live.rt and live.key == floor(t.X) .. ":" .. floor(t.Y)
        local rt = mine and live.rt or (not via and not mort and route) or nil
        local z = BigiToolsNav and BigiToolsNav.etage and BigiToolsNav.etage(c, x, y, rt and rt.pts)
        ax, ay, d, off = S.Aim({ c = c, X = x, Y = y, z = z, vue = mine and Vue(c, x, y) }, t, rt)
        -- hors du chemin assez longtemps (pas un virage coupé) : on en recalcule un depuis ici
        if mine and live.depart and BigiToolsNav.faux and BigiToolsNav.faux(c, live.depart) then live.off, live.depart = true, nil end
        -- un mur entre le joueur et le chemin (entré dans un bâtiment) : recalculé sans attendre l'écart, une fois par place
        if not (mine and off and off > 8 and off <= OFF) then live.mur = nil
        elseif BigiToolsNav.vue and rt.qx and GetTime() - (live.murVu or 0) > 0.5 then
            live.murVu = GetTime()
            local ok, vu = pcall(BigiToolsNav.vue, c, x, y, rt.qx, rt.qy)
            live.mur = ok and not vu and not (live.murX and (x - live.murX) ^ 2 + (y - live.murY) ^ 2 < 64)
        end
        local ecarte = off and (off > OFF or off > PRES and (live.cout or 0) < LEGER and GetTime() - (live.at or 0) > 4)
        if mine and off and (ecarte or live.mur) then
            live.offSince = live.offSince or GetTime()
            if GetTime() - live.offSince > OFF_SECS then
                live.off = true
                if live.mur then live.mur, live.murX, live.murY = nil, x, y end
            end
        else live.offSince = nil end
        local src = mine and "calculé en jeu" or route and "préparé par l'app" or "tout droit"
        if src ~= live.src then live.src = src Log("suit", src, floor(x), floor(y), "->", floor(t.X), floor(t.Y)) end
        trail = { rt = rt, p = { X = x, Y = y, z = z }, t = t }
        lastTrail = trail
        lastTrail.at = GetTime()
        if not wmLayer then MapLayer() end
        if mort then text = (d >= 1000 and ("%.1f km"):format(d / 1000):gsub("%.", ",") or ("%d m"):format(floor(d + 0.5))) .. " |cff" .. COL.titre .. "Votre corps|r"
        elseif state.hunt and not via and d <= 40 then text = "|cff" .. COL.fait .. "Zone de chasse|r · " .. state.hunt
        elseif d <= max(6, min(t.r or 8, 15)) then text = "|cff" .. COL.fait .. "Sur place|r"
        else text = d >= 1000 and ("%.1f km"):format(d / 1000):gsub("%.", ",") or ("%d m"):format(floor(d + 0.5)) end
        if state.hunt and not via and not mort and d > 40 then text = text .. " |cff" .. COL.titre .. state.hunt .. "|r" end
        if via then text = text .. " |cff" .. COL.titre .. via.text .. "|r"
        elseif d > 1000 and state.zone and not mort then text = text .. " |cff" .. COL.gris .. "(" .. state.zone .. ")|r" end
        if face then
            visible = true
            local a = atan2(ay - y, ax - x) - face -- nord = 0, sens inverse des aiguilles d'une montre, comme l'orientation du jeu
            a = (a + pi) % (2 * pi) - pi
            -- l'aiguille rejoint la direction en douceur (un dixième de seconde environ) : pas de saut quand le chemin tourne
            local now = GetTime()
            local dt = shownAt and now - shownAt or 1
            shownAt = now
            if not shownA then shownA = a
            else
                local diff = (a - shownA + pi) % (2 * pi) - pi
                shownA = shownA + diff * min(1, dt * 12)
                shownA = (shownA + pi) % (2 * pi) - pi
            end
            if skin then skin.paint(shownA, d, d <= max(6, min(t.r or 8, 15)) or (state.hunt and not via and not mort and d <= 40)) end
            arrow:SetRotation(shownA)
            if glow then glow:SetRotation(shownA) end
            local off = abs(shownA) / pi -- 0 = dans l'axe, 1 = dans le dos
            local r, g, b
            if off < 0.5 then r, g, b = 0.2 + off * 1.6, 1, 0.25 - off * 0.3 else r, g, b = 1, 1 - (off - 0.5) * 1.6, 0.1 end
            arrow:SetVertexColor(r, g, b)
            if glow and not skin then glow:SetVertexColor(r, g, b) glow:SetAlpha(0.45 + 0.55 * max(0, 1 - abs(shownA) / 0.3)) end
        end
    end
    if arrow:IsShown() ~= visible then ShowCompass(visible) Layout() end
    if not visible then if skin and shownA then skin.paint() end shownA = nil end
    if text ~= shownText then shownText = text dist:SetText(text) end
    return d
end

-- vitesse réelle au sol sur monture (GetUnitSpeed, mètres par seconde), gardée par perso : trajet le plus rapide (Steps.lua S.Via)
local speedAt = 0
local function MeasureSpeed()
    if GetTime() - speedAt < 2 then return end
    speedAt = GetTime()
    if not (IsMounted and IsMounted()) or (IsFlying and IsFlying()) or (UnitOnTaxi and UnitOnTaxi("player")) or not GetUnitSpeed then return end
    local ok, _, run = pcall(GetUnitSpeed, "player")
    local me = BigiToolsDB and BigiToolsDB.chars and BigiToolsKey and BigiToolsDB.chars[BigiToolsKey]
    if ok and type(run) == "number" and not (issecretvalue and issecretvalue(run)) and run >= 7 and run <= 30 and me then me.mountSpeed = run end
end

-- flèche cachée : le tracé de la minicarte part avec elle
f:SetScript("OnHide", function() trail = nil pcall(BigiToolsArrowMinimap) end)
f:SetScript("OnUpdate", function()
    MeasureSpeed()
    local d = Paint()
    if state and (aimT and aimT.corps or state.target and not state.finished) then local x, y, c = Where() if aimT then Drive(x, y, c, aimT) end end
    if GetTime() - mmAt > 0.1 or not trail then
        mmAt = GetTime()
        local ok, err = pcall(BigiToolsArrowMinimap)
        if not ok and not mmErr then mmErr = true DB().guideError = { t = time(), err = "minicarte : " .. tostring(err) } Log("erreur minicarte", tostring(err)) end
    end
    -- à l'arrêt et sans évènement, l'étape ne change qu'avec le temps qui passe : revue moins souvent
    local now = GetTime()
    if dirty or now - lastTick >= 0.5 then
        local x, y = Where()
        if dirty or now - lastTick >= 1 or x ~= tickX or y ~= tickY then tickX, tickY = x, y Refresh() Target(aimT and state and state.target and aimT.X == state.target.X and aimT.Y == state.target.Y and d or nil) end -- relais (vol, quai) ou corps visé : le PNJ de l'étape n'y est pas
    end
end)

---------------------------------------------------------------------------
-- Souris : détail, boutons, déplacement
---------------------------------------------------------------------------
local function Tip()
    if not state or f:GetAlpha() < 0.5 then return end -- effacée sous une fenêtre : rien à expliquer
    GameTooltip:SetOwner(f, "ANCHOR_LEFT")
    GameTooltip:AddLine(state.guide or "Guide", 1, 0.82, 0, true)
    if state.lines then
        GameTooltip:AddLine(("Étape %d sur %d%s"):format(state.index, state.total, state.zone and (" · " .. state.zone) or ""), 0.6, 0.6, 0.6)
        for _, l in ipairs(state.lines) do GameTooltip:AddLine("• " .. Say(l), 1, 1, 1, true) end
        for _, l in ipairs(state.also) do GameTooltip:AddLine("• En chemin : " .. Say(l), 0.8, 0.8, 0.8, true) end
        for _, n in ipairs(state.notes) do GameTooltip:AddLine(n, 0.6, 0.8, 1, true) end
    end
    GameTooltip:AddLine("Glisser : déplacer. Réglages : /bigitools.", 0.5, 0.5, 0.5, true)
    GameTooltip:Show()
end
local function Over()
    local on = f:IsMouseOver()
    bBack:SetAlpha(on and 1 or 0)
    bDone:SetAlpha(on and 1 or 0)
end
f:SetScript("OnEnter", function() Over() Tip() end)
f:SetScript("OnLeave", function() GameTooltip:Hide() Over() end)
local function Wire()
    for _, b in ipairs({ bBack, bDone }) do b:HookScript("OnEnter", Over) b:HookScript("OnLeave", Over) b:SetAlpha(0) end
    bDone:SetScript("OnClick", function() S.Done() dirty = true end)
    bBack:SetScript("OnClick", function() if not S.Back() then say("début du guide : rien à annuler.") end dirty = true end)
end
Wire()
f:SetScript("OnDragStart", f.StartMoving)
f:SetScript("OnDragStop", function(self)
    self:StopMovingOrSizing()
    -- haut du cadre gardé : il grandit vers le bas quand les consignes changent
    local x, top = self:GetCenter(), self:GetTop()
    if not x or not top then return end
    DB().guidePos = { x = x, top = top, s = self:GetScale() }
    self:ClearAllPoints()
    self:SetPoint("TOP", UIParent, "BOTTOMLEFT", x, top)
end)

---------------------------------------------------------------------------
-- Événements
---------------------------------------------------------------------------
-- place choisie par le joueur (gardée avec l'échelle du moment : elle ne bouge pas si l'apparence change), sinon celle d'origine
local function PlaceFrame()
    local p, s = DB().guidePos, f:GetScale() or 1
    f:ClearAllPoints()
    if p and p.x and p.top then
        local k = (p.s or 1) / s
        f:SetPoint("TOP", UIParent, "BOTTOMLEFT", p.x * k, p.top * k)
    else f:SetPoint("TOP", UIParent, "TOP", 0, -150) end
end

local ev = CreateFrame("Frame")
for _, e in ipairs({ "PLAYER_LOGIN", "QUEST_ACCEPTED", "QUEST_TURNED_IN", "QUEST_REMOVED", "QUEST_LOG_UPDATE", "BAG_UPDATE_DELAYED", "PLAYER_LEVEL_UP", "PLAYER_MONEY",
    "ZONE_CHANGED", "ZONE_CHANGED_NEW_AREA", "PLAYER_ENTERING_WORLD", "PLAYER_LEAVING_WORLD", "SPELLS_CHANGED", "SKILL_LINES_CHANGED", "TAXIMAP_OPENED" }) do pcall(ev.RegisterEvent, ev, e) end
ev:SetScript("OnEvent", function(_, e, a, b)
    if e == "PLAYER_LOGIN" then
        -- cadre à part : celui de la flèche s'arrête quand le guide est coupé, et il faut encore effacer le chemin
        if type(BigiUI) == "table" then
            local at, failed = 0, false
            CreateFrame("Frame"):SetScript("OnUpdate", function()
                if GetTime() - at < 0.4 then return end
                at = GetTime()
                local ok, err = pcall(BigiToolsArrowBigiUI)
                if not ok and not failed then failed = true Log("erreur carte BigiUI", tostring(err)) end
            end)
        end
        PlaceFrame()
        if S.Load() then
            if not DB().noGuide then say(("guide chargé : |cffffd100%s|r. Réglage de la flèche : Options du jeu, AddOns, BigiTools."):format(S.Plan().title)) end
            C_Timer.After(1, Refresh) -- le journal de quêtes arrive juste après la connexion
        end
        return
    end
    if e == "PLAYER_LEAVING_WORLD" then loading = true return end
    if e == "PLAYER_ENTERING_WORLD" then
        loading = true
        C_Timer.After(1, function() loading = false if S.Plan() then Refresh() end end)
    end
    if e == "QUEST_TURNED_IN" then S.TurnedIn(a) elseif e == "QUEST_ACCEPTED" then S.Accepted(b or a) end
    -- écran de chargement : les cartes de marche du continent se chargent maintenant, pas en pleine partie
    if e == "PLAYER_ENTERING_WORLD" and BigiToolsNav and not DB().noGuide and S.Plan() and not (InCombatLockdown and InCombatLockdown()) then
        local _, _, c = Where()
        if c then pcall(BigiToolsNav.ensure, c) end
    end
    dirty = true
end)

BigiToolsGuide = {
    Toggle = function(on)
        if on == nil then on = DB().noGuide and true or false end
        DB().noGuide = (not on) or nil
        if on and not S.Plan() then say("aucun guide chargé. Guide à choisir dans BigiTools, puis /reload.") return end
        Refresh()
    end,
    ArrowOnly = function(on) DB().guideArrowOnly = on or nil if S.Plan() then Refresh() end end,
    Refresh = function() if S.Plan() then Refresh() end end,
    ResetPosition = function() DB().guidePos = nil PlaceFrame() end,
    -- Apparence fournie par BigiUI : la direction, les textes et les boutons restent ceux d'ici.
    --   s.scale, s.size : échelle du cadre, taille de la boussole    s.col : couleurs des textes (mêmes clés que COL)
    --   s.paint(angle, distance, arrivé) : dessine la direction à chaque image (sans argument : cachée)
    --   s.layout(dernierTexte, boussole) : appelé quand les textes changent    s.back, s.done : boutons    s.gap : interligne    s.trail : couleur du tracé sur la minicarte
    -- Renvoie les éléments à habiller : frame, anchor (place de la boussole), dist, lines, next.
    Style = function(s)
        skin = s
        SIZE = s.size or SIZE
        for k, v in pairs(s.col or {}) do COL[k] = v end
        arrow:SetSize(SIZE, SIZE)
        arrow:SetAlpha(0)
        for _, p in ipairs(parts) do p.t:SetAlpha(0) end
        if s.scale then f:SetScale(s.scale) PlaceFrame() end
        if s.back then
            bBack:Hide() bDone:Hide()
            bBack, bDone = s.back, s.done
            Wire()
        end
        shownText = nil
        return { frame = f, anchor = arrow, dist = dist, lines = lines, next = nextLine, Refresh = function() Layout() end, Place = PlaceFrame }
    end,
}
