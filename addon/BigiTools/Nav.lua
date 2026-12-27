-- Marche en jeu : chemins à pied, étage du joueur, murs entre deux points. Le calcul et les cartes sont ceux de Polestar
-- (dossier Nav3D, GPL-3.0-or-later) ; l'app BigiTools fait tourner les mêmes fichiers (engine\src\nav3d.js).
-- Cartes : un addon par continent (BigiTools_Nav_*), écrit par l'app et chargé à la demande.
-- Repère : UnitPosition du jeu, X vers le nord, Y vers l'ouest, en yards.
local _, ns = ...
local huge, abs, sqrt, min, max, floor = math.huge, math.abs, math.sqrt, math.min, math.max, math.floor
local M3 = ns.Nav3DBackend -- absent tant que le jeu n'a pas été relancé après une mise à jour : la flèche garde alors les chemins de l'app
local P = {}
ns.Path = P -- réglages lus par le moteur à chaque calcul
function ns.doorWalk() end -- comptoirs relevés à la main par Polestar : pas repris
local Nav = {}
BigiToolsNav = Nav

Nav.ADDONS = { [0] = "BigiTools_Nav_EK", [1] = "BigiTools_Nav_Kalimdor", [2991] = "BigiTools_Nav_Zephras" }

local function hypot(a, b) return sqrt(a * a + b * b) end

-- Tranches ------------------------------------------------------------------------------------------------
-- Le moteur appelle Checkpoint sans arrêt : passé l'heure, le calcul en cours rend la main jusqu'à l'image suivante.
local TRANCHE = 1 -- millisecondes par appel ; l'appelant enchaîne les appels tant qu'il lui reste du temps
local clock, encours, fin = debugprofilestop, nil, huge
P.jobBudget = 1000000 -- cases visitées au plus
P.tileCacheKB, P.evictPerFrame = 6144, 2
function P.Checkpoint()
    if encours and clock() > fin and coroutine.running() == encours then coroutine.yield("suite") end
end
function P.Prefetch(cont, X, Y) if Nav.lire then Nav.lire(cont, X, Y) end end
local function avance(co, ...)
    local a, b = encours, fin
    encours, fin = clock and co or nil, clock and clock() + TRANCHE or huge
    local ok, r, why = coroutine.resume(co, ...)
    encours, fin = a, b
    return ok, r, why
end

-- Cartes --------------------------------------------------------------------------------------------------
local PRET = {}
function Nav.map(cont) -- vrai quand les cartes de ce continent sont là et lisibles
    if PRET[cont] ~= nil then return PRET[cont] end
    local D = BigiToolsNavData and BigiToolsNavData[cont]
    if not M3 or not D then return false end
    PRET[cont] = D.format == 6 and M3.ValidateMap(cont, D) and M3.State(cont) ~= nil or false
    return PRET[cont]
end
-- charge l'addon de cartes du continent (hors combat) ; true si les cartes sont là
function Nav.ensure(cont)
    if Nav.map(cont) then return true end
    local name = Nav.ADDONS[cont]
    if not M3 or not name or Nav.tried == cont then return false end
    if InCombatLockdown and InCombatLockdown() then return false end
    Nav.tried = cont
    local load = (C_AddOns and C_AddOns.LoadAddOn) or LoadAddOn
    if load then
        local ok, loaded, why = pcall(load, name)
        Nav.loadError = not ok and tostring(loaded) or not loaded and (name .. " : " .. tostring(why)) or nil
    else Nav.loadError = "LoadAddOn absent" end
    return Nav.map(cont)
end

-- Étage du joueur -----------------------------------------------------------------------------------------
-- Le jeu ne donne pas la hauteur. Le moteur garde les sols possibles et écarte ceux que les pas faits rendent impossibles.
-- z : hauteur retenue ; sur : nettement plus probable que les autres.
local etage = {}
local lecture = {} -- morceau de carte sous le joueur, lu par tranches
function Nav.lire(cont, X, Y)
    if lecture.co then return end
    lecture.co = coroutine.create(function() M3.Prefetch(cont, X, Y) end)
end
local function lis()
    if not lecture.co then return end
    local ok = avance(lecture.co)
    if not ok or coroutine.status(lecture.co) == "dead" then lecture.co = nil end
end
local vus, colle = {}, {} -- colle : place du joueur sur le chemin qu'il suit
-- Le jeu dit dans quelle salle est le personnage (« Quartier des marchands »), et la carte connaît la salle de chaque sol : un étage
-- d'une autre salle est donc faux. Rend le nom porté par la carte (Salles.lua traduit le français).
local ids = {}
local function annonce()
    local function lu(f) local t = f and f() if t and not (issecretvalue and issecretvalue(t)) and t ~= "" then return t end end
    local t = lu(GetSubZoneText) or lu(GetZoneText)
    return t and (ns.salles and ns.salles[t] or t)
end
-- vrai si le sol retenu est dans une autre salle que celle annoncée ; puis la hauteur du sol de la bonne salle, s'il y en a un ici ou à deux pas
local PAS = { { 0, 0 }, { 2.5, 0 }, { -2.5, 0 }, { 0, 2.5 }, { 0, -2.5 } }
local function autreSalle(cont, X, Y, z, nom)
    local noms = BigiToolsNavData[cont].areaNames
    if not noms or not nom or not z then return false end
    local ici, bon = nil, nil
    for k, p in ipairs(PAS) do
        for i = 1, M3.SurfacesAt(cont, X + p[1], Y + p[2], vus, ids, false) or 0 do
            local n = noms[ids[i]]
            if k == 1 and abs(vus[i] - z) < 1.5 then ici = n or "" end
            if n == nom and (not bon or abs(vus[i] - z) < abs(bon - z)) then bon = vus[i] end
        end
        if k == 1 and (ici == nom or ici == "") then return false end -- "" : dehors, la carte ne nomme rien
        if bon then break end
    end
    return ici ~= nil or bon ~= nil, bon
end
-- à appeler plusieurs fois par seconde. vol : en vol, ou place inconnue. dedans : le jeu dit le personnage sous un toit.
-- Rend vrai tant que la carte se lit : à rappeler dès l'image suivante.
-- Contre un mur, le sol sous les pieds manque parfois à la carte, et un étage au-dessus passe pour le seul possible.
-- Vrai si un sol d'une autre hauteur que ceux de cette place existe à deux pas.
local AUTOUR = { { 2.5, 0 }, { -2.5, 0 }, { 0, 2.5 }, { 0, -2.5 }, { 1.8, 1.8 }, { 1.8, -1.8 }, { -1.8, 1.8 }, { -1.8, -1.8 } }
local ici = {}
local function manqueSol(cont, X, Y)
    local n = M3.SurfacesAt(cont, X, Y, vus, nil, false) or 0
    for i = 1, n do ici[i] = vus[i] end
    for _, p in ipairs(AUTOUR) do
        for i = 1, M3.SurfacesAt(cont, X + p[1], Y + p[2], vus, nil, false) or 0 do
            local connu = false
            for k = 1, n do if abs(ici[k] - vus[i]) < 5 then connu = true break end end
            if not connu then return true end
        end
    end
    return false
end
function Nav.suis(cont, X, Y, vol, dedans, tombe, nage, dt)
    if not cont or not Nav.map(cont) then return end
    if vol then etage.z, etage.c, colle.z, colle.pts = nil, nil, nil, nil M3.FloorReset() return end
    if lecture.co then lis() if lecture.co then return true end end
    if M3.SurfacesAt(cont, X, Y, vus, nil, false) == nil then
        if etage.manque == X then etage.manque = nil return end -- lu, et rien à cette place
        etage.manque = X
        Nav.lire(cont, X, Y)
        return true
    end
    etage.manque = nil
    local g = Nav.garde -- étage de la session précédente : il vaut si le personnage est resté là
    Nav.garde = nil
    local pas = etage.c == cont and hypot(X - etage.x, Y - etage.y) or huge
    if pas > 30 then pas = huge end -- pierre de foyer, portail, cimetière : une arrivée, même sans changer de continent
    if pas == huge then
        M3.FloorReset()
        etage.neuf, etage.doute, etage.trajet, etage.appui, etage.lus = 0, 0, 0, nil, 0
    end
    local nom = annonce()
    if pas < 0.3 and etage.dedans == dedans and etage.nom == nom and not tombe and not etage.voisin then etage.t = nil return end
    etage.voisin = nil
    -- arrivé là où un sol manque : rien n'est sûr, et le choix se refait au premier pas qui le retrouve
    if pas == huge then etage.manqueSol = manqueSol(cont, X, Y) and { X, Y } or nil
    elseif etage.manqueSol then
        local loin = hypot(X - etage.manqueSol[1], Y - etage.manqueSol[2]) > 8
        if loin or not manqueSol(cont, X, Y) then
            etage.manqueSol = nil
            if not loin then M3.FloorReset() colle.z, colle.pts, etage.change = nil, nil, GetTime() + 2 end
        end
    end
    local z, marge = M3.FloorStep(cont, X, Y, pas == huge and 0 or pas, nil, dt or 0.25, dedans, nage, nil, false, tombe)
    if g and g.z and g.c == cont and g.p == BigiToolsKey and hypot(X - g.x, Y - g.y) < 20 then
        etage.appui, etage.manqueSol = true, nil -- appui : l'étage vient d'une marche suivie, pas d'une supposition à l'arrivée ; rien à refaire au premier pas
        M3.FloorAnchor(g.z)
        z, marge = M3.FloorStep(cont, X, Y, 0, nil, dt or 0.25, dedans, nage, nil, false, tombe)
    end
    -- Arrivée (connexion, téléportation) : corrigé aussitôt. En marche, le nom change un peu avant ou après la porte : le désaccord doit durer.
    local d = dt or 0.25
    etage.neuf = (etage.neuf or 9) + d
    local faux, bon = autreSalle(cont, X, Y, z, nom)
    etage.doute, etage.trajet = faux and (etage.doute or 0) + d or 0, faux and (etage.trajet or 0) + (pas < huge and pas or 0) or 0
    if faux and bon and (etage.neuf < 3 or etage.doute > 2 and etage.trajet > 6) then
        M3.FloorAnchor(bon)
        z, marge = M3.FloorStep(cont, X, Y, 0, nil, d, dedans, nage, nil, false, tombe)
        etage.doute, etage.trajet, colle.z, colle.pts = 0, 0, nil, nil
        faux = z and abs(z - bon) > 3
    end
    etage.c, etage.x, etage.y, etage.z, etage.dedans, etage.nom = cont, X, Y, z, dedans, nom
    etage.sur = (marge or 0) >= 2.5 and not (faux and etage.neuf < 3) and not etage.manqueSol
    etage.appui = etage.appui or etage.sur
    -- La carte du morceau voisin manque pour reconnaître un sol enterré sous un bâtiment : elle se lit, puis l'étage est revu sur place.
    local vx, vy = M3.FloorMiss()
    if vx and etage.lusX and hypot(X - etage.lusX, Y - etage.lusY) > 40 then etage.lus = 0 end
    if vx and (etage.lus or 0) < 12 then
        etage.lusX, etage.lusY = X, Y
        etage.lus, etage.voisin = (etage.lus or 0) + 1, true
        Nav.lire(cont, vx, vy)
        return true
    end
end
-- Une rampe au-dessus d'une salle, un pont au-dessus d'une rue : à plat, le même pas convient aux deux. Tant que le joueur suit son
-- chemin, son étage est celui du chemin ; il le quitte en s'en écartant de quelques mètres, ou là où ce sol n'existe pas.
local function surChemin(cont, X, Y, pts)
    if colle.pts == pts and colle.x == X and colle.y == Y then return colle.z end
    local suite = colle.pts == pts and colle.z and hypot(X - colle.x, Y - colle.y) < 20
    -- chemin recalculé en route : le nouveau part de l'étage où l'ancien était suivi
    local garde = not suite and colle.z and colle.c == cont and hypot(X - colle.x, Y - colle.y) < 3
    local de, a, vers = 2, #pts, (suite or garde) and colle.z or etage.z
    if suite then de, a = max(2, colle.i - 15), min(#pts, colle.i + 25) end
    local mieux, z, rang = huge, nil, nil
    for i = de, a do
        local p, q = pts[i - 1], pts[i]
        if p[3] and q[3] then
            local dx, dy = q[1] - p[1], q[2] - p[2]
            local s = max(0, min(1, ((X - p[1]) * dx + (Y - p[2]) * dy) / max(0.01, dx * dx + dy * dy)))
            local d = hypot(p[1] + s * dx - X, p[2] + s * dy - Y)
            local h = p[3] + (q[3] - p[3]) * s
            local note = d + abs(h - vers)
            if d < 5 and abs(h - vers) < (suite and 6 or 4) and note < mieux then mieux, z, rang = note, h, i end
        end
    end
    if z then -- le sol de la carte à cette hauteur
        local n, sol = M3.SurfacesAt(cont, X, Y, vus, nil, false), nil
        for k = 1, n or 0 do if abs(vus[k] - z) < 3.5 and (not sol or abs(vus[k] - z) < abs(sol - z)) then sol = vus[k] end end
        if n and n > 0 and not sol then
            -- contre une rambarde ou un mur, la carte s'arrête un peu avant le bord : le même sol à deux pas suffit
            local pres = false
            for _, p in ipairs(AUTOUR) do
                for k = 1, M3.SurfacesAt(cont, X + p[1], Y + p[2], vus, nil, false) or 0 do if abs(vus[k] - z) < 3.5 then pres = true break end end
                if pres then break end
            end
            if not pres then z = nil end
        else z = sol or z end
    end
    if z then colle.c, colle.pts, colle.x, colle.y, colle.z, colle.i = cont, pts, X, Y, z, rang
    elseif colle.pts == pts then colle.pts, colle.z = nil, nil end
    return z
end
-- hauteur retenue au dernier relevé, et si elle est sûre
local function retenue(cont)
    if etage.c ~= cont or not etage.z then return nil end
    if colle.z and colle.c == cont and hypot(etage.x - colle.x, etage.y - colle.y) < 3 then return colle.z, true end
    return etage.z, etage.sur
end
-- Hauteur du joueur à cette place, quand elle est connue. pts : le chemin suivi
function Nav.etage(cont, X, Y, pts)
    if etage.c ~= cont or not etage.z or hypot(X - etage.x, Y - etage.y) > 20 then return nil end
    return pts and surChemin(cont, X, Y, pts) or (retenue(cont))
end
-- vrai tant que la carte sous le joueur se lit : un chemin calculé maintenant pourrait partir du mauvais étage
function Nav.cherche(cont) return etage.c ~= cont or etage.voisin or etage.manque ~= nil end
-- vrai quand un chemin est parti d'un autre étage que celui du joueur, reconnu depuis : à recalculer. depart : voir Job:step
function Nav.faux(cont, depart)
    local z, sur = retenue(cont)
    if not depart or not z then return false end
    local d = hypot(etage.x - depart[1], etage.y - depart[2])
    local ecart = 4 + 0.6 * d
    if d >= 25 or abs(z - depart[3]) <= ecart then return false end
    -- étage incertain (deux sols proches se valent) : le chemin est faux si aucun des étages possibles n'est celui de son départ
    return sur or GetTime() <= (etage.change or 0) or M3.FloorCost ~= nil and M3.FloorCost(depart[3], ecart) > 2.5
end

-- Sol et murs ---------------------------------------------------------------------------------------------
-- hauteur du sol bâti le plus haut à cette place (pont, plancher), nil si la carte n'est pas encore lue
function Nav.ground(cont, X, Y)
    if not Nav.map(cont) then return nil end
    local n, h = M3.SurfacesAt(cont, X, Y, vus, nil, false), nil
    for i = 1, n or 0 do if not h or vus[i] > h then h = vus[i] end end
    return h
end
-- sol le plus proche de la hauteur z à cette place ; nil tant que la carte n'y est pas lue (elle se lit alors en fond)
local place = { n = 0 } -- sols de la dernière place demandée : la même sert souvent plusieurs fois de suite
function Nav.sol(cont, X, Y, z)
    if not Nav.map(cont) then return nil end
    if place.c ~= cont or place.X ~= X or place.Y ~= Y then
        local n = M3.SurfacesAt(cont, X, Y, place, nil, false)
        place.c = n and cont or nil
        if not n then
            if X ~= Nav.vide or Y ~= Nav.videY then Nav.vide, Nav.videY = X, Y Nav.lire(cont, X, Y) end
            return nil
        end
        place.X, place.Y, place.n = X, Y, n
    end
    local h = place[1]
    if z then for i = 2, place.n do if abs(place[i] - z) < abs(h - z) then h = place[i] end end end
    return place.n > 0 and h or nil
end
-- faux quand un mur ou le vide sépare les deux points à hauteur du joueur ; vrai aussi quand on ne sait pas. Z1 : hauteur de l'arrivée ;
-- passe : le joueur doit pouvoir y marcher tout droit, avec la largeur d'un personnage (un bout de rambarde frôlé l'arrête)
local LARGEUR = 0.6
function Nav.vue(cont, X0, Y0, X1, Y1, Z1, passe)
    if not Nav.map(cont) then return true end
    local z, sur = retenue(cont)
    -- En combat l'étage n'est plus suivi : la hauteur d'une autre place prendrait la pente pour un mur.
    if not sur or hypot(X0 - etage.x, Y0 - etage.y) > 6 then return true end
    if passe then return M3.SightClear(cont, X0, Y0, z, X1, Y1, Z1, nil, true, LARGEUR) ~= false end
    return M3.Sight(cont, X0, Y0, z, X1, Y1, Z1, nil, true) ~= false
end

-- Bâtiment entre la caméra et un point : rend la place où il commence et celle où il finit, ou nil (rien, ou on ne sait pas).
-- X0, Y0 : sol sous la caméra ; Z0 : hauteur du joueur. Une clôture ou une caisse, plus minces, se voient par-dessus ; l'eau ne cache rien.
local EPAIS, PAS_BATI = 3, .5
-- en ville, le sol d'une rue et celui d'une salle portent la même marque : une salle a un plancher ou un toit au-dessus d'elle
local function couvert(cont, X, Y, z)
    for i = 1, M3.SurfacesAt(cont, X, Y, vus, nil, false) or 0 do if vus[i] > z + 2.5 then return true end end
    return false
end
function Nav.batiment(cont, X0, Y0, Z0, X1, Y1, Z1)
    local rayon, espace, tuiles = ns.Nav3DRaycast, ns.Nav3DSpatial, ns.Nav3DTileStore
    if not Z0 or not Z1 or not rayon or not espace or not tuiles or not Nav.map(cont) then return nil end
    local st = tuiles.StateIfResident(cont)
    local _, p, z = nil, nil, nil
    if st then _, p, z = espace.FindPolyLoaded(st, X0, Y0, Z0, 6) end
    if not p then return nil end
    local ok, a = rayon.Sight(cont, X0, Y0, z, X1, Y1, Z1, nil, true)
    if ok ~= false or a <= 0 then return nil end
    local ok2, b = rayon.Sight(cont, X1, Y1, Z1, X0, Y0, z, nil, true)
    if ok2 ~= false or b <= 0 then return nil end
    local dx, dy = X1 - X0, Y1 - Y0
    local d = hypot(dx, dy)
    if (1 - a - b) * d < EPAIS then return nil end
    -- Entre les deux, par demi-mètres : seuls ceux qui sont bouchés à la suite font un bâtiment (au mètre, un sur cinq était manqué). Deux arbres séparés par du sol libre n'en font pas un.
    local debut, h, salle = nil, nil, nil
    for m = 0, floor((1 - a - b) * d / PAS_BATI) do
        local s = a + m * PAS_BATI / d
        local x, y, droite = X0 + dx * s, Y0 + dy * s, z + (Z1 - z) * s
        local t, q, g = espace.FindPolyLoaded(st, x, y, h or droite, 3)
        if not q and h then t, q, g = espace.FindPolyLoaded(st, x, y, droite, 3) end
        local genre = q and t.pa[q] % 8
        h = g or h
        if genre == 6 then return nil end
        -- le plafond se cherche tous les mètres : c'est le plus coûteux
        if genre ~= 5 then salle = nil elseif salle == nil or m % 2 == 0 then salle = couvert(cont, x, y, g) end
        if genre and genre ~= 4 and not salle then debut = nil
        else debut = debut or s if (s - debut) * d >= EPAIS - PAS_BATI then return X0 + dx * debut, Y0 + dy * debut, x, y end end
    end
    return nil
end

-- Chemins -------------------------------------------------------------------------------------------------
-- Nav.job(...) prépare un calcul ; job:step(tranche) l'avance d'une milliseconde et renvoie :
-- le chemin { pts = { {X, Y, Z}, ... }, yards } ; ou nil, "busy" (rappeler) ; ou nil, raison. Sans argument, d'un trait.
-- o : horde (true / false), z (hauteur de la cible)
Nav.SANS = "pas de chemin à pied"
local RAISON = { unreachable = Nav.SANS, disconnected = Nav.SANS, unsafe = Nav.SANS, budget = "chemin trop long à chercher", offmesh = "hors des cartes", outside = "hors des cartes", nodata = "pas de cartes" }
local LARGE = 130000 -- second essai, plus large, quand le premier s'est arrêté trop tôt
local Job = {}
Job.__index = Job
local ouverts = {} -- vidée par le ménage plus bas : un calcul oublié sans être lâché garderait ses cartes en mémoire
local function lache(j) -- calcul fini ou abandonné : sa mémoire sert au suivant
    if j.travail then M3.Spare(j.travail) end
    if j.co then ns.Nav3DTileStore.ReleaseDecodeOwner(j.co) end
    j.travail, j.co = nil, nil
    ouverts[j] = nil
end
function Nav.job(cont, fx, fy, tx, ty, o)
    if not Nav.map(cont) then return nil, "pas de cartes" end
    return setmetatable({ cont = cont, fx = fx, fy = fy, tx = tx, ty = ty, o = o or {}, n = 0, z = Nav.etage(cont, fx, fy) }, Job)
end
local function ouvre(j)
    local camp = j.o.horde == true and "Horde" or j.o.horde == false and "Alliance" or nil
    local opts = { profile = camp, maxExp = j.large and LARGE or nil }
    j.essai = M3.NewFind(j.cont, { x = j.fx, y = j.fy, z = j.z }, { x = j.tx, y = j.ty, z = j.o.z }, opts, false, false, false)
    j.co = coroutine.create(function() local _, r, why = M3.Step(j.essai) return r, why end)
end
local function rends(j, r)
    local pts, yards = {}, 0
    for i = 1, #r do
        local a = r[i]
        pts[i] = { a.x, a.y, a.z, monte = a.rideFrom and true or nil } -- monte : ce point est en haut ou en bas d'un ascenseur
    end
    pts[1][1], pts[1][2] = j.fx, j.fy
    if #pts < 2 then pts[2] = { j.tx, j.ty, pts[1][3] } end
    local q = pts[#pts]
    if hypot(q[1] - j.tx, q[2] - j.ty) > 1 then pts[#pts + 1] = { j.tx, j.ty, q[3] } else q[1], q[2] = j.tx, j.ty end
    for i = 2, #pts do yards = yards + hypot(pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]) end
    return { pts = pts, yards = yards, depart = r[1].z and { j.fx, j.fy, r[1].z } or nil }
end
function Job:step(budget)
    if self.fini then return nil, self.fini end
    repeat
        if not self.co then ouvre(self) ouverts[self] = true end
        self.vu = GetTime and GetTime() or 0
        local avant = M3.Scratch(self.travail) -- chaque calcul garde son plan de travail : deux destinations avancent tour à tour
        local ok, r, why
        if budget then ok, r, why = avance(self.co) else ok, r, why = coroutine.resume(self.co) end
        self.travail = M3.Scratch(avant)
        self.n = self.essai.expansions or self.n
        if ok and coroutine.status(self.co) ~= "dead" then
            if budget then return nil, "busy" end
        elseif not ok then
            lache(self)
            self.fini = tostring(r)
            return nil, self.fini
        else
            lache(self)
            if type(r) == "table" and #r > 0 then self.fini = "déjà rendu" return rends(self, r) end
            if why == "budget" and not self.large then self.large = true
            elseif self.z and (why == "unreachable" or why == "disconnected") and not self.libre then self.libre, self.z, self.large = true, nil, nil -- étage mal reconnu : le moteur choisit
            else self.fini = RAISON[why] or tostring(why) return nil, self.fini end
            if budget then return nil, "busy" end
        end
    until false
end
-- d'un trait (tests, outils)
function Nav.walk(cont, fx, fy, tx, ty, o)
    local j, why = Nav.job(cont, fx, fy, tx, ty, o)
    if not j then return nil, why end
    return j:step()
end
-- continent quitté : ce qui a été lu est rendu (les cartes brutes restent chargées)
function Nav.forget(cont)
    if not PRET[cont] then return end
    for j in pairs(ouverts) do j.travail = nil lache(j) end
    if lecture.co then ns.Nav3DTileStore.ReleaseDecodeOwner(lecture.co) end
    lecture.co, PRET[cont] = nil, nil
    if etage.c == cont then etage.c, etage.z, colle.z, colle.pts = nil, nil, nil, nil end
    M3.ClearCaches()
end

-- l'étage se suit dès que les cartes sont là, guide affiché ou non
if M3 and CreateFrame and UnitPosition then
    local at, menage = 0, 0
    CreateFrame("Frame"):SetScript("OnUpdate", function(_, dt)
        at, menage = at + dt, menage + dt
        if at < 0.2 or InCombatLockdown and InCombatLockdown() then return end
        local x, y, _, c = UnitPosition("player")
        if x and c and not (issecretvalue and (issecretvalue(x) or issecretvalue(c))) then
            local vol = UnitOnTaxi and UnitOnTaxi("player") or IsFlying and IsFlying()
            local ok, lit = pcall(Nav.suis, c, x, y, vol, IsIndoors and IsIndoors() or false, IsFalling and IsFalling() or false, IsSwimming and IsSwimming() or false, at)
            at = ok and lit and 0.2 or 0
        else at = 0 end
        if menage > 5 then -- calculs que plus personne ne suit
            menage = 0
            local ici = GetTime()
            for j in pairs(ouverts) do if ici - (j.vu or 0) > 5 then lache(j) end end
        end
    end)
    -- un rechargement contre un mur ne fait pas oublier l'étage
    local f = CreateFrame("Frame")
    f:RegisterEvent("PLAYER_LOGIN")
    f:RegisterEvent("PLAYER_LOGOUT")
    f:SetScript("OnEvent", function(_, ev)
        if type(BigiToolsDB) ~= "table" then return end
        if ev == "PLAYER_LOGIN" then Nav.garde = BigiToolsDB.navEtage return end
        local z, sur = retenue(etage.c)
        BigiToolsDB.navEtage = z and (sur or etage.appui) and { p = BigiToolsKey, c = etage.c, x = etage.x, y = etage.y, z = z } or nil
    end)
end
