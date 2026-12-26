-- BigiTools : chemins à pied calculés EN JEU, depuis la position du joueur, pour la flèche.
-- Port de engine\src\navgrid.js (mêmes cartes, mêmes règles, mêmes prix) : tests\nav-jeu.test.mjs compare les deux.
-- Cartes : addons BigiTools_Nav_* (écrits par l'app, engine\src\navpack.js), chargés une fois sur leur continent.
-- Repère du jeu : X vers le nord, Y vers l'ouest, en yards (UnitPosition). Une grappe = un bloc (533,33 m), 128 × 128 cases.
-- Un nœud = une case du sol (0 à 16383) ou un étage (16384 et plus) ; numéro global = grappe × NODE + nœud.
-- La recherche part de la CIBLE et se garde : le joueur bouge, la cible non, donc chaque nouvelle position coûte presque rien.
-- Elle avance par petites tranches à chaque image (jamais d'à-coup), et jamais en combat.

local Nav = {}
BigiToolsNav = Nav

local floor, sqrt, abs, huge, min, max = math.floor, math.sqrt, math.abs, math.huge, math.min, math.max
local byte = string.byte
local T, C = 1600 / 3, 128
local CS, N0, NODE = T / C, C * C, 131072
local DX = { [0] = 1, -1, 0, 0, 1, 1, -1, -1 }
local DY = { [0] = 0, 0, 1, -1, 1, -1, 1, -1 }
local OPP = { [0] = 1, 0, 3, 2, 7, 6, 5, 4 }
local LEN = {}
for d = 0, 7 do LEN[d] = sqrt(DX[d] * DX[d] + DY[d] * DY[d]) * CS end
local DIR = {} -- (dx + 1) * 3 + dy + 1 -> direction
for d = 0, 7 do DIR[(DX[d] + 1) * 3 + DY[d] + 1] = d end
local B64 = {}
do local A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/" for i = 1, 64 do B64[byte(A, i)] = i - 1 end end
local POW = {} for i = 0, 8 do POW[i] = 2 ^ i end
-- bit b (puissance de 2) de v, sans bibliothèque de bits
local function has(v, b) return v % (b + b) >= b end
local function hypot(a, b) return sqrt(a * a + b * b) end

-- Lire une grappe coûte 10 à 40 ms, le temps de plusieurs images : la main est rendue toutes les 2 ms, au milieu de la lecture s'il le faut.
-- Seulement dans une coroutine ouverte par « avance » : un appel direct va toujours jusqu'au bout.
local reprise, coupable = 0, false
local function souffle()
    if not coupable then return end
    local d = debugprofilestop() - reprise
    if d > 2 or d < 0 then coroutine.yield() end -- négatif : compteur remis à zéro par un autre addon
end
local function avance(co)
    local avant = coupable
    coupable = debugprofilestop ~= nil
    if coupable and not avant then reprise = debugprofilestop() end
    local ok, a, b = coroutine.resume(co)
    coupable = avant
    return ok, a, b
end

Nav.ADDONS = { [0] = "BigiTools_Nav_EK", [1] = "BigiTools_Nav_Kalimdor", [2991] = "BigiTools_Nav_Zephras" }

---------------------------------------------------------------------------
-- Pages compressées -> texte
---------------------------------------------------------------------------
function Nav.inflate(s) -- remplacé par les tests hors du jeu
    local E = C_EncodingUtil
    if not E or not E.DecompressString or not Enum or not Enum.CompressionMethod then return nil end
    local ok, r = pcall(E.DecompressString, s, Enum.CompressionMethod.Zlib)
    return ok and r or nil
end

-- lecteur des colonnes de nombres (symboles de 6 bits)
local function reader(s)
    local p = 1
    local r = {}
    function r.sym() local v = B64[byte(s, p)] p = p + 1 return v end
    function r.num(w) local v = 0 while w > 0 do v = v * 64 + B64[byte(s, p)] p = p + 1 w = w - 1 end return v end
    function r.b32()
        local v, k = 0, 1
        while true do
            local x = B64[byte(s, p)] p = p + 1
            if x < 32 then return v + x * k end
            v = v + (x - 32) * k
            k = k * 32
        end
    end
    function r.zig() local v = r.b32() if v % 2 == 1 then return -(v + 1) / 2 end return v / 2 end
    return r
end

---------------------------------------------------------------------------
-- Carte d'un continent
---------------------------------------------------------------------------
local Map = {}
Map.__index = Map
local MAPS = {}

-- carte prête à servir, ou nil (cartes absentes : la flèche garde les chemins de l'app)
function Nav.map(cont)
    if MAPS[cont] ~= nil then return MAPS[cont] or nil end
    local D = BigiToolsNavData and BigiToolsNavData[cont]
    if not D then return nil end
    local M = setmetatable({ cont = cont, m = D, P = D.pages, cl = {}, ncl = 0, used = {}, lit = {}, lq = setmetatable({}, { __mode = "k" }), tick = 0, trees = {}, K = D.nx * D.ny }, Map)
    MAPS[cont] = M
    return M
end
-- charge l'addon de cartes du continent (hors combat) ; true si les cartes sont là
function Nav.ensure(cont)
    if BigiToolsNavData and BigiToolsNavData[cont] then return true end
    local name = Nav.ADDONS[cont]
    if not name or Nav.tried == cont then return false end
    if InCombatLockdown and InCombatLockdown() then return false end
    Nav.tried = cont
    local load = (C_AddOns and C_AddOns.LoadAddOn) or LoadAddOn
    if load then
        local ok, loaded, why = pcall(load, name)
        Nav.loadError = not ok and tostring(loaded) or not loaded and (name .. " : " .. tostring(why)) or nil
    else Nav.loadError = "LoadAddOn absent" end
    return BigiToolsNavData ~= nil and BigiToolsNavData[cont] ~= nil
end

-- continent quitté : ses grappes décodées et ses recherches sont libérées (les cartes brutes restent chargées)
function Nav.forget(cont) if MAPS[cont] then MAPS[cont] = nil end end
function Map:page(field, k)
    local s = self.P[field] and self.P[field][k]
    if not s then return nil end
    return Nav.inflate(s)
end

-- lecture par tranches : vrai quand la grappe est prête (ou hors de la carte), faux s'il faut rappeler
function Map:prete(k)
    if not debugprofilestop or self.cl[k] ~= nil or not (k >= 0 and k < self.K) then return true end
    local co = self.lit[k]
    if not co then co = coroutine.create(function() self:cluster(k) end) self.lit[k] = co end
    local ok = avance(co)
    if not ok or coroutine.status(co) == "dead" then self.lit[k] = nil return true end
    return false
end
-- grappes où l'on peut se tenir autour d'un point (14 cases, voir snap)
function Map:autour(X, Y)
    local m = self.m
    for dx = -1, 1, 2 do for dy = -1, 1, 2 do
        local a, b = floor((X + dx * 15 * CS) / T) - m.cx0, floor((Y + dy * 15 * CS) / T) - m.cy0
        if a >= 0 and b >= 0 and a < m.nx and b < m.ny and not self:prete(a * m.ny + b) then return false end
    end end
    return true
end
-- à appeler avant Nav.job : faux tant que les cartes du départ et de la cible se lisent
function Nav.prepare(cont, fx, fy, tx, ty)
    local M = Nav.map(cont)
    if not M then return true end
    if not (M:autour(fx, fy) and M:autour(tx, ty)) then return false end
    if not debugprofilestop then return true end
    if M._l then -- l'étage du joueur se reconnaît avant le premier calcul, sinon le chemin part du mauvais côté du mur ; cent images au plus
        M.patience = M.suivi and 0 or (M.patience or 100) - 1
        return M.patience <= 0
    end
    -- les ascenseurs du continent, une fois : leurs grappes sont loin d'ici
    M.lc = M.lc or coroutine.create(function() M:lifts() end)
    local ok = avance(M.lc)
    if ok and coroutine.status(M.lc) ~= "dead" then return false end
    M.lc = nil
    return M._l == nil -- lecture ratée : le calcul se passe d'eux
end

-- grappe décodée (gardées en mémoire : GARDE au plus, 0,5 à 1,5 Mo chacune ; la moins récemment utilisée lâchée)
-- Une recherche de 2 km en touche une quarantaine à la fois : avec moins, les mêmes sont relues sans fin.
local GARDE = 64
function Map:cluster(k)
    if not (k >= 0 and k < self.K) then return nil end
    local c = self.cl[k]
    local tick = self.tick + 1
    self.tick = tick
    if c == nil then
        c = self:decode(k) or false
        if self.cl[k] ~= nil then self.used[k] = tick return self.cl[k] or nil end -- lue entre-temps par un autre calcul
        if self.ncl >= GARDE then -- la moins récemment utilisée part
            local old, ou = nil, huge
            for kk, cc in pairs(self.cl) do local u = self.used[kk] or 0 if u < ou then old, ou = kk, u end end
            self.cl[old], self.used[old] = nil, nil
            self.ncl = self.ncl - 1
        end
        self.heavy = true -- un décodage vient d'avoir lieu : la recherche rend la main (Tree:run)
        self.cl[k], self.lit[k] = c, nil
        self.ncl = self.ncl + 1
    end
    self.used[k] = tick
    return c or nil
end

function Map:decode(k)
    local g, h = self:page("grid", k), self:page("height", k)
    if not g or not h then return nil end
    local V, F, Z = {}, {}, {}
    local n, v, f = 0, 0, 0
    for i = 1, #g do
        if n >= N0 then break end
        local s = B64[byte(g, i)]
        if s < 48 then
            f = s % 16
            v = (s - f) / 16
            V[n], F[n] = v, f
            n = n + 1
        else
            for _ = 48, s do
                if n >= N0 then break end
                V[n], F[n] = v, f
                n = n + 1
            end
        end
    end
    for a = n, N0 - 1 do V[a], F[a] = 0, 0 end
    souffle()
    local p, rep, delta, last, hl = 1, 0, 0, 0, #h
    for a = 0, N0 - 1 do
        if a % 2048 == 0 then souffle() end
        if V[a] ~= 0 then
            local pred
            if a % C > 0 and V[a - 1] ~= 0 then pred = Z[a - 1]
            elseif a >= C and V[a - C] ~= 0 then pred = Z[a - C]
            else pred = last end
            local val
            if rep > 0 then rep = rep - 1 val = pred + delta
            else
                local s = B64[byte(h, p)]
                if s == 47 then val = B64[byte(h, p + 1)] * 64 + B64[byte(h, p + 2)] - 2048 p = p + 3
                else
                    delta = s - 23
                    p = p + 1
                    while p <= hl and B64[byte(h, p)] >= 48 do rep = rep + B64[byte(h, p)] - 47 p = p + 1 end
                    val = pred + delta
                end
            end
            last = val
            Z[a] = val
        end
    end
    local zs = self.m.zstep
    for a = 0, N0 - 1 do if V[a] ~= 0 then Z[a] = Z[a] * zs end end
    -- pas ouverts du sol : 1 = +x, 2 = +y, 4 = +x+y, 8 = +x-y (une diagonale passe si un des deux détours en L passe, ou si la carte l'ouvre)
    local Mo = {}
    for a = N0 - 1, 0, -1 do
        if a % 1024 == 0 then souffle() end
        local m = 0
        if V[a] ~= 0 then
            local y, fa = a % C, F[a]
            local right = a + C < N0
            if right and V[a + C] ~= 0 and not has(fa, 1) then m = m + 1 end
            if y < C - 1 and V[a + 1] ~= 0 and not has(fa, 2) then m = m + 2 end
            if right and y < C - 1 and V[a + C + 1] ~= 0 and (has(fa, 4) or (has(m, 1) and has(Mo[a + C], 2)) or (has(m, 2) and has(Mo[a + 1], 1))) then m = m + 4 end
            if right and y > 0 and V[a + C - 1] ~= 0 and (has(fa, 8) or (has(m, 1) and has(Mo[a + C - 1], 2)) or (V[a - 1] ~= 0 and F[a - 1] % 4 == 0)) then m = m + 8 end
        end
        Mo[a] = m
    end
    local c = { V = V, F = F, M = Mo, Z = Z, T = N0, at = {}, first = {}, count = {}, lm = nil, x = {}, cls = {} }
    self:floors(c, self:page("floor", k))
    souffle()
    local cls = c.cls
    local cl = self:page("class", k)
    n = 0
    if cl then
        local cv = 0
        for i = 1, #cl do
            if n >= c.T then break end
            local s = B64[byte(cl, i)]
            if s < 48 then cv = s cls[n] = s n = n + 1
            else for _ = 48, s do if n >= c.T then break end cls[n] = cv n = n + 1 end end
        end
    end
    for a = n, c.T - 1 do cls[a] = 0 end
    souffle()
    -- rangement compact (mémoire : ≈ 0,5 Mo par grappe au lieu de 4) : un nombre par case = V + 4 F + 64 M + 1024 classe ;
    -- sol (0 à N0 - 1) et étages à part, hauteurs à part (une table qui déborde de 16 384 cases double de taille)
    local P, Pf, Zg, Zf, Vt, Ft, Mt, Zt = {}, {}, {}, {}, c.V, c.F, c.M, c.Z
    for a = 0, N0 - 1 do if a % 2048 == 0 then souffle() end P[a] = Vt[a] + 4 * Ft[a] + 64 * Mt[a] + 1024 * cls[a] Zg[a] = Zt[a] or 0 end
    souffle()
    for f = N0, c.T - 1 do if f % 512 == 0 then souffle() end Pf[f - N0] = Vt[f] + 1024 * cls[f] Zf[f - N0] = Zt[f] or 0 end
    c.P, c.Pf, c.Z, c.Zf = P, Pf, Zg, Zf
    c.V, c.F, c.M, c.cls = nil, nil, nil, nil
    -- étages d'une case : 1er étage × 64 + nombre d'étages ; liaisons des étages par étage (pas de clés éparses)
    local fc = {}
    souffle()
    for lc, n0 in pairs(c.count) do fc[lc] = c.first[lc] * 64 + n0 end
    c.fc, c.first, c.count = fc, nil, nil
    if c.lm then local lmf = {} for f = N0, c.T - 1 do lmf[f - N0] = c.lm[f] or 0 end c.lmf, c.lm = lmf, nil end
    souffle()
    -- liaisons supplémentaires d'un nœud : jusqu'à 5 paires (direction, couche) dans un seul nombre (base 1024), sinon la liste
    for u, l in pairs(c.x) do
        if #l <= 10 then
            local v, mul = 0.0, 1.0 -- flottants : exacts jusqu'à 2^53 (les entiers 32 bits de fengari, dans les tests, déborderaient)
            for j = 1, #l, 2 do v = v + (1 + l[j] + 8 * l[j + 1]) * mul mul = mul * 1024 end
            c.x[u] = v
        end
    end
    c.trail = self:page("trail", k)
    return c
end
-- case u d'une grappe : nombre rangé (voir decode) et hauteur
local function pk(c, u) if u < N0 then return c.P[u] end return c.Pf[u - N0] end
local function zz(c, u) if u < N0 then return c.Z[u] end return c.Zf[u - N0] end

function Map:floors(c, page)
    if not page then return end
    local r = reader(page)
    local n = r.b32()
    local cells, cnt = {}, {}
    local pp = -1
    for i = 0, n - 1 do if i % 256 == 0 then souffle() end pp = pp + r.b32() + 1 cells[i] = pp end
    local total = 0
    for i = 0, n - 1 do cnt[i] = r.sym() total = total + cnt[i] end
    local V, Z, at, lm = c.V, c.Z, c.at, {}
    for i = 0, total - 1 do if i % 256 == 0 then souffle() end V[N0 + i] = r.sym() end
    local q, first = 0, 0
    for i = 0, n - 1 do
        if i % 256 == 0 then souffle() end
        c.first[cells[i]] = N0 + q
        c.count[cells[i]] = cnt[i]
        local below = first
        for j = 0, cnt[i] - 1 do
            below = below + r.zig()
            if j == 0 then first = below end
            Z[N0 + q] = below
            at[q] = cells[i]
            q = q + 1
        end
    end
    for i = 0, total - 1 do if i % 256 == 0 then souffle() end lm[N0 + i] = r.num(2) % 256 end
    c.T, c.lm = N0 + total, lm
    local m = r.b32()
    local who, dir, lay = {}, {}, {}
    local u = 0
    for i = 0, m - 1 do if i % 256 == 0 then souffle() end u = u + r.zig() who[i] = u end
    for i = 0, m - 1 do if i % 256 == 0 then souffle() end dir[i] = r.sym() end
    for i = 0, m - 1 do if i % 256 == 0 then souffle() end lay[i] = r.sym() end
    local X = c.x
    local function add(uu, d, layer) local l = X[uu] if not l then l = {} X[uu] = l end l[#l + 1] = d l[#l + 1] = layer end
    for i = 0, m - 1 do if i % 256 == 0 then souffle() end add(who[i], dir[i], lay[i]) end
    -- dans la grappe, une case du sol rejoint un étage par l'inverse des liaisons de l'étage
    local function back(fl, d, layer)
        local lc = at[fl - N0]
        local x, y = (lc - lc % C) / C + DX[d], lc % C + DY[d]
        if x < 0 or y < 0 or x >= C or y >= C then return end
        local t = self:surface(c, x * C + y, layer, Z[fl])
        if t >= 0 and t < N0 then add(t, OPP[d], fl - c.first[lc] + 1) end
    end
    for fl = N0, c.T - 1 do if fl % 256 == 0 then souffle() end for d = 0, 7 do if has(lm[fl], POW[d]) then back(fl, d, -1) end end end
    for i = 0, m - 1 do if i % 256 == 0 then souffle() end if who[i] >= N0 then back(who[i], dir[i], lay[i]) end end
end

-- surface d'une case : couche 0 = sol, i = i-ème étage, -1 = la plus proche de la hauteur h
function Map:surface(c, lc, layer, h)
    local P = c.P -- nil pendant le décodage : V et Z étendus aux étages
    local walk = P and P[lc] % 4 or c.V[lc]
    if layer == 0 then return walk ~= 0 and lc or -1 end
    local fi, n
    if c.fc then local f = c.fc[lc] if f then n = f % 64 fi = (f - n) / 64 else n = 0 end
    else fi, n = c.first[lc], c.count[lc] or 0 end
    if layer > 0 then return layer <= n and fi + layer - 1 or -1 end
    local best, gap = -1, huge
    if walk ~= 0 then best = lc gap = abs(c.Z[lc] - h) end
    for i = 0, n - 1 do
        local zf = P and c.Zf[fi + i - N0] or c.Z[fi + i]
        local g = abs(zf - h)
        if g < gap then gap = g best = fi + i end
    end
    return best
end
local function cellOf(c, u) if u < N0 then return u end return c.at[u - N0] end

-- case voisine : grappe, case (nil hors de la carte)
function Map:next(k, lc, d)
    local X, Y = (lc - lc % C) / C + DX[d], lc % C + DY[d]
    if X >= 0 and Y >= 0 and X < C and Y < C then return k, X * C + Y end
    local ny = self.m.ny
    local a = floor(k / ny) + (X < 0 and -1 or X >= C and 1 or 0)
    local b = k % ny + (Y < 0 and -1 or Y >= C and 1 or 0)
    if a < 0 or b < 0 or a >= self.m.nx or b >= ny then return nil end
    return a * ny + b, (X % C) * C + Y % C
end

-- pas droit du sol : grappe, case de l'autre côté, ou nil s'il est fermé
function Map:straight(k, a, d)
    local k2, b = self:next(k, a, d)
    if not k2 then return nil end
    local A, B = self:cluster(k), self:cluster(k2)
    if not A or not B then return nil end
    local pa, pb = A.P[a], B.P[b]
    if pa % 4 == 0 or pb % 4 == 0 then return nil end
    local f = (d == 0 or d == 2) and pa or pb
    f = (f % 64 - f % 4) / 4
    if has(f, d < 2 and 1 or 2) then return nil end
    return k2, b
end
local OPENBIT = { [0] = 1, 1, 2, 2, 4, 8, 8, 4 }
function Map:open(k, c, u, k2, v, d)
    if k == k2 then
        local p = (d == 0 or d == 2 or d == 4 or d == 5) and c.P[u] or c.P[v]
        return has((p % 1024 - p % 64) / 64, OPENBIT[d])
    end
    if d < 4 then return self:straight(k, u, d) ~= nil end
    local dx, dy = DX[d] > 0 and 0 or 1, DY[d] > 0 and 2 or 3
    local pk, pv = self:straight(k, u, dx)
    if pk and self:straight(pk, pv, dy) then return true end
    local rk, rv = self:straight(k, u, dy)
    if rk and self:straight(rk, rv, dx) then return true end
    local t = self:cluster(k2)
    if not t or t.P[v] % 4 == 0 then return false end
    local pu, pv = c.P[u], t.P[v]
    if DX[d] > 0 then return has((pu % 64 - pu % 4) / 4, DY[d] > 0 and 4 or 8) end
    return has((pv % 64 - pv % 4) / 4, DY[d] < 0 and 4 or 8)
end

-- voisins d'un nœud, rangés dans out : numéro global, direction (8 = ascenseur), longueur imposée (0 = selon le pas) ; renvoie leur nombre × 3
function Map:each(k, u, out)
    local c = self:cluster(k)
    local lc = cellOf(c, u)
    local n = 0
    local lm = u >= N0 and c.lmf and c.lmf[u - N0] or 0
    for d = 0, 7 do
        local link = lm > 0 and has(lm, POW[d])
        if u < N0 or link then
            local k2, v = self:next(k, lc, d)
            if k2 then
                if u < N0 and self:open(k, c, u, k2, v, d) then out[n + 1], out[n + 2], out[n + 3] = k2 * NODE + v, d, 0 n = n + 3 end
                if link then
                    local t = self:cluster(k2)
                    local w = t and self:surface(t, v, -1, zz(c, u)) or -1
                    if w >= 0 then out[n + 1], out[n + 2], out[n + 3] = k2 * NODE + w, d, 0 n = n + 3 end
                end
            end
        end
    end
    local ex = c.x[u]
    if ex then
        local function link(d, layer)
            local k2, v = self:next(k, lc, d)
            local t = k2 and self:cluster(k2)
            local w = t and self:surface(t, v, layer, zz(c, u)) or -1
            if w >= 0 then out[n + 1], out[n + 2], out[n + 3] = k2 * NODE + w, d, 0 n = n + 3 end
        end
        if type(ex) == "number" then
            while ex > 0 do local p = ex % 1024 ex = (ex - p) / 1024 local d = (p - 1) % 8 link(d, (p - 1 - d) / 8) end
        else for i = 1, #ex, 2 do link(ex[i], ex[i + 1]) end end
    end
    local id = k * NODE + u
    for _, l in ipairs(self:lifts()) do
        if l.a == id then out[n + 1], out[n + 2], out[n + 3] = l.b, 8, l.yards n = n + 3
        elseif l.b == id then out[n + 1], out[n + 2], out[n + 3] = l.a, 8, l.yards n = n + 3 end
    end
    return n
end

function Map:lifts()
    if not self._l then
        -- La recherche des pieds d'ascenseur repasse par ici : elle seule reçoit une liste vide. La vraie n'est donnée qu'entière,
        -- car la recherche peut rendre la main au milieu, et même être abandonnée.
        local qui = coroutine.running() or "direct"
        if self.lq[qui] then return {} end
        self.lq[qui] = true
        local out = {}
        for _, l in ipairs(self.m.lifts or {}) do
            local a = self:snap(l.X, l.Y, { z = l.bas, tol = 6, big = 900 })[1]
            local b = self:snap(l.X, l.Y, { z = l.haut, tol = 6, big = 900 })[1]
            if a and b and a ~= b then out[#out + 1] = { a = a, b = b, yards = l.secs * 8 } end
        end
        self.lq[qui] = nil
        self._l = out
    end
    return self._l
end

-- taille de la zone reliée à un nœud (comptée jusqu'à mx) : un toit, un rebord isolé n'en fait que quelques cases
function Map:size(id, mx)
    local seen, q, nb = { [id] = true }, { id }, {}
    local count, i = 1, 1
    while i <= #q and count < mx do
        if i % 64 == 0 then souffle() end
        local x = q[i]
        local k = floor(x / NODE)
        local n = self:each(k, x - k * NODE, nb)
        for j = 1, n, 3 do
            local v = nb[j]
            if nb[j + 1] < 8 and not seen[v] then seen[v] = true count = count + 1 q[#q + 1] = v end
        end
        i = i + 1
    end
    return count
end

-- nœuds où l'on se tient à ce point (14 cases autour au plus), le plus proche d'abord, reliés au reste du monde (au moins `big`
-- cases, sinon c'est un toit ou un rebord). z : hauteur connue, à tol près ; map : carte du jeu (ville sous terre : dedans ou en surface)
function Map:snap(X, Y, o)
    o = o or {}
    local z, map, tol, big = o.z, o.map, o.tol or 10, o.big or 400
    local m = self.m
    local gx, gy = X / CS - m.cx0 * C, Y / CS - m.cy0 * C
    local ix, iy, ny = floor(gx), floor(gy), m.ny
    local under = m.under or {}
    local city = map and under[map]
    local zone
    for _, u in pairs(under) do if X > u.monde[1] and X < u.monde[3] and Y > u.monde[2] and Y < u.monde[4] then zone = u break end end
    local function fits(h)
        if city then return h >= city.hauteur[1] and h <= city.hauteur[2] end
        if zone and map ~= nil then return h < zone.hauteur[1] or h > zone.hauteur[2] end
        return true
    end
    local far, alone
    for r = 0, 14 do
        local hits = {}
        for dx = -r, r do
            for dy = -r, r do
                if max(abs(dx), abs(dy)) == r then
                    local x, y = ix + dx, iy + dy
                    if x >= 0 and y >= 0 and x < m.nx * C and y < ny * C then
                        local k = floor(x / C) * ny + floor(y / C)
                        local c = self:cluster(k)
                        if c then
                            local lc = (x % C) * C + y % C
                            local d = hypot(x + 0.5 - gx, y + 0.5 - gy) * CS
                            local f = c.fc[lc]
                            local nf = f and f % 64 or 0
                            local f0 = f and (f - nf) / 64
                            for i = -1, nf - 1 do
                                local u = i < 0 and lc or f0 + i
                                if not (i < 0 and c.P[lc] % 4 == 0) then
                                    local h = zz(c, u)
                                    local gap = z and abs(h - z) or 0
                                    if (z and gap <= tol) or (not z and fits(h)) then hits[#hits + 1] = { d + 2 * gap + (i < 0 and 0 or 0.5), k * NODE + u, #hits }
                                    elseif z and (not far or gap < far[1]) then far = { gap, k * NODE + u } end
                                end
                            end
                        end
                    end
                end
            end
        end
        if #hits > 0 then
            table.sort(hits, function(a, b) if a[1] ~= b[1] then return a[1] < b[1] end return a[3] < b[3] end) -- à égalité, l'ordre de visite (comme navgrid.js)
            local ok = {}
            for i = 1, min(12, #hits) do if self:size(hits[i][2], big) >= big then ok[#ok + 1] = hits[i][2] end end
            if #ok > 0 then return ok end
            if not alone then alone = {} for i = 1, #hits do alone[i] = hits[i][2] end end
        end
    end
    return alone or (far and { far[2] }) or {}
end

-- hauteur du sol à ce point, lissée entre les cases ; nil si les cartes ne sont pas chargées, au bord du vide ou au-dessus d'une ville souterraine
function Nav.ground(cont, X, Y)
    local M = BigiToolsNavData and BigiToolsNavData[cont] and Nav.map(cont)
    if not M then return nil end
    local m = M.m
    local gx, gy = X / CS - m.cx0 * C - 0.5, Y / CS - m.cy0 * C - 0.5
    local ix, iy = floor(gx), floor(gy)
    local s, w, lo, hi = 0, 0, huge, -huge
    for dx = 0, 1 do
        for dy = 0, 1 do
            local x, y = ix + dx, iy + dy
            if x >= 0 and y >= 0 and x < m.nx * C and y < m.ny * C then
                local c = M:cluster(floor(x / C) * m.ny + floor(y / C))
                local a = (x % C) * C + y % C
                local z = c and c.P[a] % 4 ~= 0 and c.Z[a]
                if z then
                    local p = (dx == 0 and 1 - gx + ix or gx - ix) * (dy == 0 and 1 - gy + iy or gy - iy)
                    s, w, lo, hi = s + z * p, w + p, min(lo, z), max(hi, z)
                end
            end
        end
    end
    if w < 0.3 or hi - lo > 6 then return nil end -- marche ou falaise : pas de moyenne
    return s / w
end

-- Étage du joueur. Le jeu ne donne pas la hauteur : elle est sûre là où il n'y a qu'un sol, puis gardée de proche en proche.
-- Sans elle, un chemin commencé au pied d'un mur peut partir du toit au-dessus. À appeler plusieurs fois par seconde.
-- vol : en vol, ou place inconnue ; l'étage est oublié. dedans : le jeu dit le personnage sous un toit.
-- chute : mètres perdus dans une chute qui vient de finir.
function Nav.suis(cont, X, Y, vol, dedans, chute)
    local M = cont and MAPS[cont]
    local g = Nav.garde -- étage de la session précédente : il vaut si le personnage est resté là
    if g and cont and not (M and (M._l or M.lc)) and (g.c ~= cont or hypot(X - g.x, Y - g.y) > 5) then Nav.garde = nil end
    if not M then return end
    if vol then M.etage, M.suivi = nil, true return end
    if debugprofilestop and not M._l then return end -- ascenseurs pas encore lus : ils le seraient ici d'un trait, l'image figée
    if g and not M.etage and g.c == cont and g.p == BigiToolsKey and hypot(X - g.x, Y - g.y) < 20 then M.etage = { x = g.x, y = g.y, z = g.z, cote = g.cote } end
    Nav.garde = nil
    local m, e = M.m, M.etage
    local d = e and hypot(X - e.x, Y - e.y) or 0
    if d > 25 then M.etage, e, d = nil, nil, 0 end -- téléportation, ou trop loin sans rien reconnaître
    for _, l in ipairs(m.lifts or {}) do -- un ascenseur change d'étage sans que la place change
        if l.secs > 1 and hypot(l.X - X, l.Y - Y) < 15 then M.etage, M.suivi = nil, true return end
    end
    local x, y = floor(X / CS - m.cx0 * C), floor(Y / CS - m.cy0 * C)
    if x < 0 or y < 0 or x >= m.nx * C or y >= m.ny * C then M.suivi = true return end
    local k = floor(x / C) * m.ny + floor(y / C)
    if not M:autour(X, Y) then return true end -- cartes en lecture : à rappeler dès l'image suivante
    M.suivi = true
    local c = M:cluster(k)
    if not c then return end
    if e and e.cote then -- côté du mur gardé d'une session à l'autre
        e.id = M:snap(e.cote[1], e.cote[2], { z = e.cote[3], tol = 2 })[1]
        e.cote = nil
    end
    local lc = (x % C) * C + y % C
    local f = c.fc[lc]
    local nf = f and f % 64 or 0
    local f0 = f and (f - nf) / 64
    local bas, n, sols = huge, 0, {}
    local function sol(z) -- nœud de cette case à cette hauteur
        local u = M:surface(c, lc, -1, z)
        return u >= 0 and abs(zz(c, u) - z) <= 1 and k * NODE + u or nil
    end
    for i = -1, nf - 1 do
        local u = i < 0 and lc or f0 + i
        if not (i < 0 and c.P[lc] % 4 == 0) then
            local h = zz(c, u)
            bas, n = min(bas, h), n + 1
            sols[n] = h
        end
    end
    if n == 0 then return end
    if not e then
        if n == 1 or n == 2 and dedans then M.etage = { x = X, y = Y, z = bas, id = M:cote(nil, sol(bas), X, Y) } end
        return
    end
    -- où mène un pas depuis cette hauteur : rien si l'étage n'existe plus ici
    local function suite(ez, eid, second)
        local pres, sous, bas_
        for i = 1, n do
            local h = sols[i]
            if not pres or abs(h - ez) < abs(pres - ez) then pres = h end
            if h < ez and (not sous or h > sous) then sous = h end
            if chute and (not bas_ or abs(h - ez + chute) < abs(bas_ - ez + chute)) then bas_ = h end
        end
        if chute then -- le sol à la hauteur d'arrivée ; très loin d'elle (chute ralentie), le premier en dessous
            local h = abs(bas_ - ez + chute) <= 8 and bas_ or sous or pres
            return h, M:cote(nil, sol(h), X, Y)
        end
        local loin = abs(pres - ez)
        if loin > 5 or loin > 2.5 and eid then
            local u = eid and loin <= 8 and not second and sol(pres)
            loin = not (u and M:relie(eid, u))
        else loin = false end
        if loin then -- le sol manque ici à cet étage (bord de rampe) : s'il continue juste à côté, on y est encore
            local h, id
            for dx = -1, 1 do
                for dy = -1, 1 do
                    local a, b = x + dx, y + dy
                    local q = floor(a / C) * m.ny + floor(b / C)
                    local v = (dx ~= 0 or dy ~= 0) and a >= 0 and b >= 0 and a < m.nx * C and b < m.ny * C and M:cluster(q)
                    local u = v and M:surface(v, (a % C) * C + b % C, -1, ez) or -1
                    local hv = u >= 0 and zz(v, u)
                    if hv and abs(hv - ez) <= 4 and (not h or abs(hv - ez) < abs(h - ez)) then h, id = hv, q * NODE + u end
                end
            end
            if h and abs(h - ez) < abs(pres - ez) then return h, M:cote(eid, id, X, Y) end
        end
        local z, avant = pres, eid
        if abs(pres - ez) > 3 + 1.5 * d then z, avant = sous, nil end -- une chute ; plus haut, personne n'y saute : l'étage connu reste
        if not z then return end
        if avant then -- petite chute : l'ancien nœud est resté en haut
            local q = floor(avant / NODE)
            if abs(zz(M:cluster(q), avant - q * NODE) - z) > 5 then avant = nil end
        end
        return z, M:cote(avant, sol(z), X, Y)
    end
    local z, id = suite(e.z, e.id)
    if not z and e.autre then z, id = suite(e.autre.z, e.autre.id, true) end
    if not z then return end
    -- Au départ d'une rampe, deux sols sont à portée du même pas. Les deux sont suivis, jusqu'à ce que l'un s'arrête ou que
    -- le trajet désigne le bon (Nav.etage).
    local a, za, ida = e.autre, nil, nil
    if a and not chute then
        za, ida = suite(a.z, a.id, true)
        if not za or abs(za - a.z) > 4 then za = nil
        elseif abs(z - e.z) > 5 then z, id, za = za, ida, nil
        elseif abs(za - z) < 1.5 then za = nil end
    elseif not chute and e.id then
        for i = 1, n do
            local h = sols[i]
            if abs(h - e.z) <= 3.5 and abs(h - z) >= 1.5 and (not za or abs(h - e.z) < abs(za - e.z)) then
                local u = sol(h)
                if u and M:relie(e.id, u) then za, ida = h, u end
            end
        end
    end
    M.etage = { x = X, y = Y, z = z, id = id, autre = za and { z = za, id = ida } or nil }
end
-- vrai quand un ou deux pas mènent d'un nœud à l'autre
function Map:relie(avant, id)
    local vus, file, a, b = { [avant] = 0 }, { avant }, 1, 1
    local nb = {}
    while a <= b do
        local q = file[a] a = a + 1
        local k = floor(q / NODE)
        for i = 1, self:each(k, q - k * NODE, nb), 3 do
            local v = nb[i]
            if v == id then return true end
            if not vus[v] and vus[q] < 2 then vus[v] = vus[q] + 1 b = b + 1 file[b] = v end
        end
    end
    return false
end
-- Côté du mur où marche le joueur. Contre un mur, sa place peut tomber dans la case d'après, déjà de l'autre côté : un nœud
-- que quelques pas ne rejoignent pas n'est cru qu'à huit mètres du précédent.
function Map:cote(avant, id, X, Y)
    if id == avant then return avant end
    if id and avant and self:relie(avant, id) then return id end
    if avant then
        local x, y = self:pos(avant)
        if hypot(X - x, Y - y) < 8 then return avant end
    end
    return id and self:size(id, 400) >= 400 and id or nil -- ni case de mur, ni toit isolé
end
-- vrai quand un chemin est parti d'un autre étage que celui du joueur, reconnu depuis : à recalculer. depart : voir Job:step
function Nav.faux(cont, depart)
    local e = depart and MAPS[cont] and MAPS[cont].etage
    if not e then return false end
    local d = hypot(e.x - depart[1], e.y - depart[2])
    return d < 25 and abs(e.z - depart[3]) > 5 + 0.6 * d
end
-- Hauteur du joueur à cette place, quand elle est connue. pts : le chemin suivi, { {x, y, z}, ... } ; il départage deux sols
-- possibles (pied d'une rampe).
function Nav.etage(cont, X, Y, pts)
    local e = cont and MAPS[cont] and MAPS[cont].etage
    local o = e and e.autre
    if o and pts and not o.vu then
        local m1, m2 = huge, huge
        for i = 2, #pts do
            local p, q = pts[i - 1], pts[i]
            local dx, dy = q[1] - p[1], q[2] - p[2]
            local s = max(0, min(1, ((X - p[1]) * dx + (Y - p[2]) * dy) / max(1, dx * dx + dy * dy)))
            local d = hypot(p[1] + s * dx - X, p[2] + s * dy - Y)
            if d < 8 and p[3] and q[3] then
                local h = p[3] + (q[3] - p[3]) * s
                m1, m2 = min(m1, d + 3 * abs(h - e.z)), min(m2, d + 3 * abs(h - o.z))
            end
        end
        o.vu = m1 < huge or m2 < huge -- une fois par pas : Nav.suis refait l'étage à chaque passage
        if m2 + 1 < m1 then e.z, e.id, o.z, o.id = o.z, o.id, e.z, e.id end
    end
    return e and hypot(X - e.x, Y - e.y) < 20 and e.z or nil
end
-- nœuds de départ : ceux de l'étage du joueur quand il est connu, sinon tous. Rend aussi vrai quand aucun ne va à cet étage
-- (toit isolé) : le chemin part d'ailleurs, le recalculer n'y changerait rien.
function Map:depart(X, Y, map)
    local e = self.etage
    local ici = e and hypot(X - e.x, Y - e.y) < 20 or false
    if ici then
        local out = {}
        if e.id then
            local x, y = self:pos(e.id)
            local k = floor(e.id / NODE)
            if hypot(X - x, Y - y) < 10 and abs(zz(self:cluster(k), e.id - k * NODE) - e.z) <= 5 then return { e.id } end
        end
        for _, id in ipairs(self:snap(X, Y, { map = map, z = e.z, tol = 5 })) do
            local k = floor(id / NODE)
            if abs(zz(self:cluster(k), id - k * NODE) - e.z) <= 5 then out[#out + 1] = id end
        end
        if #out > 0 and self:size(out[1], 400) >= 400 then return out end
    end
    return self:snap(X, Y, { map = map }), ici
end

-- position du nœud dans le monde
function Map:pos(id)
    local k = floor(id / NODE)
    local lc = id - k * NODE
    if lc >= N0 then lc = cellOf(self:cluster(k), lc) end -- une case du sol dit sa place sans lire la grappe
    local m = self.m
    return (m.cx0 + floor(k / m.ny)) * T + ((lc - lc % C) / C + 0.5) * CS, (m.cy0 + k % m.ny) * T + (lc % C + 0.5) * CS
end

-- prix d'un pas vers ce nœud : route, pente, eau, intérieur, ville ennemie ; sentiers relevés par BigiTools
function Map:price(k, u, horde)
    local c = self:cluster(k)
    local pc = pk(c, u)
    local cl = (pc - pc % 1024) / 1024
    local b = cl % 8
    local p
    if pc % 4 == 2 then p = 3 elseif b == 1 then p = 0.5 elseif b == 2 then p = 1.3 elseif b == 3 then p = 3 elseif b == 4 then p = 1.5 else p = 1 end
    if u < N0 and p >= 1 and p < 2 and c.trail then
        local x = byte(c.trail, floor(u / 8) + 1)
        if x and has(x, POW[u % 8]) then p = 0.6 end
    end
    local hub = (horde == true and has(cl, 8)) or (horde == false and has(cl % 32, 16))
    return hub and p * 20 or p
end

---------------------------------------------------------------------------
-- File de priorité et recherche depuis la cible
---------------------------------------------------------------------------
local function heapNew() return { k = {}, v = {}, n = 0 } end
local function heapPush(H, key, val)
    local K, Vv = H.k, H.v
    local i = H.n
    H.n = i + 1
    while i > 0 do
        local p = floor((i - 1) / 2)
        if K[p] <= key then break end
        K[i], Vv[i] = K[p], Vv[p]
        i = p
    end
    K[i], Vv[i] = key, val
end
local function heapPop(H)
    local K, Vv = H.k, H.v
    local top = Vv[0]
    local n = H.n - 1
    H.n = n
    local lk, lv = K[n], Vv[n]
    K[n], Vv[n] = nil, nil
    if n > 0 then
        local i = 0
        while true do
            local c = 2 * i + 1
            if c >= n then break end
            if c + 1 < n and K[c + 1] < K[c] then c = c + 1 end
            if lk <= K[c] then break end
            K[i], Vv[i] = K[c], Vv[c]
            i = c
        end
        K[i], Vv[i] = lk, lv
    end
    return top
end

-- grappes lues en développant ce nœud : la sienne, et ses voisines s'il est au bord
function Map:proche(id)
    local k = floor(id / NODE)
    if not self:prete(k) then return false end
    local u = id - k * NODE
    if u >= N0 then local c = self:cluster(k) if not c then return true end u = cellOf(c, u) end
    local y = u % C
    local x = (u - y) / C
    if x > 0 and y > 0 and x < C - 1 and y < C - 1 then return true end
    for d = 0, 7 do local k2 = self:next(k, u, d) if k2 and k2 ~= k and not self:prete(k2) then return false end end
    return true
end
local Tree = {}
Tree.__index = Tree
function Nav.tree(M, roots, horde, bound)
    local t = setmetatable({ M = M, horde = horde, bound = bound, heap = heapNew(), g = {}, p = {}, n = 0, nb = {} }, Tree)
    for _, r in ipairs(roots) do
        local k = floor(r / NODE)
        t:arr(k)[r - k * NODE] = 0
        heapPush(t.heap, 0, r)
    end
    return t
end
function Tree:arr(k)
    local a = self.g[k]
    if not a then a = {} self.g[k] = a self.p[k] = {} end
    return a
end
-- coût d'un nœud : positif tant qu'il est en attente, -(coût) - 1 une fois traité (pas de table « fait » à part : mémoire)
function Tree:isDone(id) local k = floor(id / NODE) local a = self.g[k] local v = a and a[id - k * NODE] return v ~= nil and v < 0 end
function Tree:cost(id) local k = floor(id / NODE) local a = self.g[k] local v = a and a[id - k * NODE] if not v then return huge end return v < 0 and -v - 1 or v end
function Tree:prev(id) local k = floor(id / NODE) local p = self.p[k][id - k * NODE] return p or -1 end
-- avance jusqu'au premier des nœuds voulus (ou jusqu'à tous) ; budget : nombre de nœuds traités cette fois.
-- Renvoie le nœud atteint ; nil, true si le budget est épuisé (à reprendre) ; nil si plus rien à chercher.
function Tree:run(goals, all, budget, maxn)
    local want, wn, total = {}, 0, 0
    for _, id in ipairs(goals) do total = total + 1 if not self:isDone(id) and not want[id] then want[id] = true wn = wn + 1 end end
    if not all and wn < total then for _, id in ipairs(goals) do if self:isDone(id) then return id end end end
    local M, H, nb, bound, horde = self.M, self.heap, self.nb, self.bound, self.horde
    maxn = maxn or 900000
    local spent = 0
    M.heavy = false
    while H.n > 0 and wn > 0 and self.n < maxn do
        if budget and (spent >= budget or M.heavy) then return nil, true end -- tranche finie, ou bloc de carte décodé à l'instant
        if budget and not M:proche(H.v[0]) then return nil, true end -- carte en cours de lecture : ce nœud attend, rien n'est entamé
        local id = heapPop(H)
        local k = floor(id / NODE)
        local u = id - k * NODE
        local gk = self.g[k]
        local here = gk[u]
        if here >= 0 then
            gk[u] = -here - 1
            self.n = self.n + 1
            spent = spent + 1
            local pu = M:price(k, u, horde)
            local cnt = M:each(k, u, nb)
            local tight = cnt < 24 and 1.25 or 1 -- au bord d'un mur ou d'un vide : un peu plus cher, on marche au milieu
            for i = 1, cnt, 3 do
                local v = nb[i]
                local kv = floor(v / NODE)
                local uv = v - kv * NODE
                local a = self:arr(kv)
                local av = a[uv]
                if not (av and av < 0) and not (bound and not bound(v)) then
                    local y = nb[i + 2]
                    local ng = here + (y > 0 and y or LEN[nb[i + 1]] * (pu + M:price(kv, uv, horde)) * tight / 2)
                    if ng < (av or huge) - 1e-4 then a[uv] = ng self.p[kv][uv] = id heapPush(H, ng, v) end
                end
            end
            if want[id] then want[id] = nil wn = wn - 1 if not all then return id end end
        end
    end
    for _, id in ipairs(goals) do if self:isDone(id) then return id end end
    return nil
end
function Tree:path(id)
    local out = { id }
    local v, n = self:prev(id), 0
    while v ~= -1 and n < 300000 do out[#out + 1] = v v = self:prev(v) n = n + 1 end
    return out
end

---------------------------------------------------------------------------
-- Tend le fil entre les nœuds d'un chemin : ligne droite tant que chaque pas est ouvert, au même étage, et ne coûte pas plus cher.
---------------------------------------------------------------------------
local function straighten(M, ids, horde)
    local nb = {}
    local function step(id, d)
        local k = floor(id / NODE)
        local n = M:each(k, id - k * NODE, nb)
        for i = 1, n, 3 do if nb[i + 1] == d then return nb[i] end end
        return -1
    end
    local function price(id) local k = floor(id / NODE) return M:price(k, id - k * NODE, horde) end
    local ny = M.m.ny
    local Px, Py, pr, acc = {}, {}, {}, {}
    local L = #ids
    for i = 1, L do
        local id = ids[i]
        local k = floor(id / NODE)
        local lc = cellOf(M:cluster(k), id - k * NODE)
        if i % 200 == 0 then souffle() end
        Px[i], Py[i] = floor(k / ny) * C + (lc - lc % C) / C, (k % ny) * C + lc % C
        pr[i] = price(id)
    end
    acc[1] = 0
    for i = 2, L do acc[i] = acc[i - 1] + hypot(Px[i] - Px[i - 1], Py[i] - Py[i - 1]) * (pr[i] + pr[i - 1]) / 2 end
    local function line(i, j)
        local limit = (acc[j] - acc[i]) * 1.08 + 1
        local x0, y0, X, Y = Px[i], Py[i], Px[j], Py[j]
        local n = max(abs(X - x0), abs(Y - y0))
        local len = hypot(X - x0, Y - y0) / (n > 0 and n or 1)
        local id, x, y, s, p = ids[i], x0, y0, 0, pr[i]
        for t = 1, n do
            local nx, nyy = floor(x0 + (X - x0) * t / n + 0.5), floor(y0 + (Y - y0) * t / n + 0.5)
            id = step(id, DIR[(nx - x + 1) * 3 + nyy - y + 1])
            if id < 0 then return false end
            local q = price(id)
            s = s + len * (p + q) / 2
            if s > limit then return false end
            p, x, y = q, nx, nyy
        end
        return id == ids[j]
    end
    local out = { 1 }
    local i = 1
    while i < L do
        local best = i + 1
        local w = 64
        while w >= 2 do
            souffle()
            local j = min(L, i + w)
            if j > i + 1 and line(i, j) then best = j break end
            w = floor(w * 0.7)
        end
        out[#out + 1] = best
        i = best
    end
    -- virages en trop laissés par les pas de longueur fixe
    for _ = 1, 2 do
        local q = 2
        while q < #out do
            souffle()
            if out[q + 1] - out[q - 1] < 160 and line(out[q - 1], out[q + 1]) then table.remove(out, q) else q = q + 1 end
        end
    end
    local r = {}
    for k = 1, #out do r[k] = ids[out[k]] end
    return r
end
Nav.straighten = straighten

-- Ce point du chemin se voit-il depuis le joueur, à son étage ? Faux derrière un mur, ou une masse de douze mètres (bâtiment, falaise).
-- Un tronc ou un rocher ne compte pas, un creux non plus. Étage inconnu ou cartes non lues : vrai.
local VOISINS = {}
function Nav.vue(cont, X0, Y0, X1, Y1)
    local M = MAPS[cont]
    local e = M and M.etage
    if not e or hypot(X0 - e.x, Y0 - e.y) > 20 or debugprofilestop and not M._l then return true end
    local m = M.m
    if e.id then -- collé à un mur, le regard part du côté où l'on marche
        local x, y = M:pos(e.id)
        if hypot(X0 - x, Y0 - y) < 8 then X0, Y0 = x, y end
    end
    local x0, y0 = floor(X0 / CS - m.cx0 * C), floor(Y0 / CS - m.cy0 * C)
    local x1, y1 = floor(X1 / CS - m.cx0 * C), floor(Y1 / CS - m.cy0 * C)
    local x, y, h, id, perdu = x0, y0, e.z, nil, 0
    local n = max(abs(x1 - x0), abs(y1 - y0))
    if n > 60 then return true end
    for t = 0, n do
        local nx, ny = floor(x0 + (x1 - x0) * t / max(1, n) + 0.5), floor(y0 + (y1 - y0) * t / max(1, n) + 0.5)
        if nx < 0 or ny < 0 or nx >= m.nx * C or ny >= m.ny * C then return true end
        local suite = -1
        if id and t > 0 then
            local d, k = DIR[(nx - x + 1) * 3 + ny - y + 1], floor(id / NODE)
            local nb = M:each(k, id - k * NODE, VOISINS)
            for i = 1, nb, 3 do if VOISINS[i + 1] == d then suite = VOISINS[i] break end end
        end
        local k = floor(nx / C) * m.ny + floor(ny / C)
        local c = M.cl[k]
        if not c then return true end
        if suite < 0 then
            -- pas fermé : le sol le plus proche de l'autre côté dit si c'est un mur, une marche ou le vide
            local lc = (nx % C) * C + ny % C
            local u = M:surface(c, lc, -1, h)
            local g = u >= 0 and zz(c, u) - h or huge
            if id and abs(g) <= 2 then return false end
            if g <= 6 then id, h, perdu = k * NODE + u, zz(c, u), 0
            else id, perdu = nil, perdu + 1 if perdu >= 3 then return false end end
        else id, h, perdu = suite, zz(c, suite - k * NODE), 0 end
        x, y = nx, ny
    end
    return true
end

---------------------------------------------------------------------------
-- Longues distances (au-delà de 3,2 km) : réseau des points de passage entre grappes (pages « graph »), comme far() dans navgrid.js.
-- Calcul dans une coroutine qui rend la main régulièrement (jamais d'à-coup).
---------------------------------------------------------------------------
local function pause() if coroutine.isyieldable == nil or coroutine.isyieldable() then coroutine.yield() end end
-- points de passage : identifiant numérique k × 1024 + i (i < 1024 dans une grappe)
-- grappe k : list[i] = { case, couche } ; liaisons du point i, à plat dans E de S[i] à S[i + 1] - 1, par 5 nombres :
-- vers (identifiant), coût alliance, coût horde, coût neutre, mètres
local GK = 1024
function Map:gates(k)
    self.GT = self.GT or {}
    local g = self.GT[k]
    if g ~= nil then return g or nil end
    local page = self:page("graph", k)
    if not page then self.GT[k] = false return nil end
    local r = reader(page)
    local n = r.num(2)
    local list, deg, edges, ny = {}, {}, {}, self.m.ny
    for i = 0, n - 1 do
        local cell = r.num(3)
        local layer = r.sym()
        r.num(2)
        deg[i] = r.sym()
        list[i] = cell * 64 + layer
    end
    local E, S = {}, {}
    local q = 1
    for i = 0, n - 1 do
        S[i] = q
        for _ = 1, deg[i] do
            local o = r.sym()
            local v, a, h, c, y = r.num(2), r.num(3), r.num(3), r.num(3), r.num(2)
            E[q], E[q + 1], E[q + 2], E[q + 3], E[q + 4] = (k + (floor(o / 3) - 1) * ny + (o % 3) - 1) * GK + v, a, h, c, y
            q = q + 5
        end
    end
    S[n] = q
    g = { list = list, E = E, S = S, n = n }
    self.GT[k] = g
    return g
end
local function splitKey(g) local i = g % GK return (g - i) / GK, i end
function Map:gateNode(key)
    local k, i = splitKey(key)
    local g = self:gates(k)
    local e = g and g.list[i]
    local c = e and self:cluster(k)
    local u = c and self:surface(c, (e - e % 64) / 64, e % 64, 0) or -1
    if u < 0 then return nil end
    return k * NODE + u
end
local function yardsOf(M, p)
    local y = 0
    for i = 2, #p do local ax, ay = M:pos(p[i - 1]) local bx, by = M:pos(p[i]) y = y + hypot(ax - bx, ay - by) end
    return y
end
-- depuis des nœuds : coût jusqu'aux points de passage de leur grappe, case par case
local function ends(M, roots, horde)
    local ks, order = {}, {}
    for _, r in ipairs(roots) do local k = floor(r / NODE) if not ks[k] then ks[k] = true order[#order + 1] = k end end
    local list = {}
    for _, k in ipairs(order) do
        local g = M:gates(k)
        if g then for i = 0, g.n - 1 do local id = M:gateNode(k * GK + i) if id then list[#list + 1] = { k * GK + i, id } end souffle() end end
    end
    local tree = Nav.tree(M, roots, horde, function(id) return ks[floor(id / NODE)] == true end)
    local goals = {}
    for i, x in ipairs(list) do goals[i] = x[2] end
    while true do
        local _, busy = tree:run(goals, true, 400)
        if not busy then break end
        pause()
    end
    local out = {}
    for _, x in ipairs(list) do
        if tree:isDone(x[2]) then local p = tree:path(x[2]) out[#out + 1] = { e = x[1], c = tree:cost(x[2]), y = yardsOf(M, p) } souffle() end
    end
    return out, tree
end
-- ascenseurs : reliés aux points de passage de leur grappe, en bas et en haut
function Map:liftLinks()
    if self.LL then return self.LL end
    local LL = {}
    for _, l in ipairs(self:lifts()) do
        local a, b = ends(self, { l.a }, nil), ends(self, { l.b }, nil)
        for _, pq in ipairs({ { a, b }, { b, a } }) do
            for _, x in ipairs(pq[1]) do
                for _, q in ipairs(pq[2]) do
                    LL[x.e] = LL[x.e] or {}
                    table.insert(LL[x.e], { to = q.e, c = x.c + q.c + l.yards, y = x.y + q.y + l.yards })
                end
            end
        end
    end
    self.LL = LL
    return LL
end
-- trajet sur le réseau : { gates = { {X, Y}… } (du départ vers la cible), yards } ; nil, raison
local function farSearch(M, fx, fy, tx, ty, o)
    local S0, R0 = (M:depart(fx, fy, o.mapFrom)), M:snap(tx, ty, { map = o.mapTo, z = o.z })
    if #S0 == 0 or #R0 == 0 then return nil, "hors des cartes" end
    local S, R = {}, {}
    for i = 1, min(4, #S0) do S[i] = S0[i] end
    for i = 1, min(4, #R0) do R[i] = R0[i] end
    local w = o.horde == true and 2 or o.horde == false and 1 or 3 -- rang du coût dans les liaisons : alliance, horde, neutre
    local A = ends(M, S, o.horde)
    local B, Btree = ends(M, R, o.horde)
    local LL = M:liftLinks()
    local want = {}
    for _, x in ipairs(B) do want[x.e] = x end
    local dist, yards, prev, done, H = {}, {}, {}, {}, heapNew()
    for _, x in ipairs(A) do if x.c < (dist[x.e] or huge) then dist[x.e], yards[x.e] = x.c, x.y heapPush(H, x.c, x.e) end end
    local best, bestCost, cnt = nil, huge, 0
    while H.n > 0 do
        local u = heapPop(H)
        if not done[u] then
            done[u] = true
            local du = dist[u]
            if du >= bestCost then break end
            local bx = want[u]
            if bx and du + bx.c < bestCost then best, bestCost = u, du + bx.c end
            local k, i = splitKey(u)
            local g = M:gates(k)
            local function relax(v, c, y)
                if not done[v] and du + c < (dist[v] or huge) then dist[v], yards[v], prev[v] = du + c, yards[u] + y, u heapPush(H, du + c, v) end
            end
            if g and g.S[i] then
                local E = g.E
                for q = g.S[i], g.S[i + 1] - 1, 5 do relax(E[q], E[q + w], E[q + 4]) end
            end
            for _, e in ipairs(LL[u] or {}) do relax(e.to, e.c, e.y) end
            cnt = cnt + 1
            if cnt % 300 == 0 then pause() else souffle() end
        end
    end
    for _, s0 in ipairs(S) do -- même grappe que la cible : chemin direct
        if Btree:isDone(s0) and Btree:cost(s0) <= bestCost then return { gates = {}, yards = yardsOf(M, Btree:path(s0)), direct = true } end
    end
    if not best then M.GT = nil return nil, "pas de chemin à pied" end
    local keys = {}
    local v = best
    while v do table.insert(keys, 1, v) v = prev[v] end
    local gates = {}
    for _, key in ipairs(keys) do local id = M:gateNode(key) if id then local x, y = M:pos(id) gates[#gates + 1] = { x, y } end souffle() end
    local res = { gates = gates, yards = yards[best] + want[best].y }
    M.GT = nil -- réseau décodé libéré (≈ 20 Mo) : relu au prochain trajet long
    return res
end
-- d'un trait (tests, outils) : trajet sur le réseau
function Nav.far(cont, fx, fy, tx, ty, o)
    local M = Nav.map(cont)
    if not M then return nil, "pas de cartes" end
    local co = coroutine.create(function() return farSearch(M, fx, fy, tx, ty, o or {}) end)
    while true do
        local ok, a, b = coroutine.resume(co)
        if not ok then return nil, tostring(a) end
        if coroutine.status(co) == "dead" then return a, b end
    end
end

---------------------------------------------------------------------------
-- Chemin à pied d'un point du monde à un autre (même carte). Travail gardé par cible : seule la recherche manquante est faite.
-- Nav.job(...) prépare le calcul ; job:step(budget) l'avance de `budget` nœuds au plus et renvoie :
-- le chemin { pts = { {X, Y}, ... }, yards } ; ou nil, "busy" (pas fini, rappeler) ; ou nil, raison.
-- o : horde (true / false), mapFrom, mapTo (cartes du jeu, villes sous terre), z (hauteur de la cible)
---------------------------------------------------------------------------
local Job = {}
Job.__index = Job
function Nav.job(cont, fx, fy, tx, ty, o)
    o = o or {}
    local M = Nav.map(cont)
    if not M then return nil, "pas de cartes" end
    local d = hypot(fx - tx, fy - ty)
    local key = floor(tx + 0.5) .. ":" .. floor(ty + 0.5) .. ":" .. tostring(o.horde)
    -- loin, ou cible déjà introuvable par une recherche courte (détour hors zone) : réseau des points de passage
    M.farOnly = M.farOnly or {}
    -- (la recherche courte est retentée en approchant : ce qui manquait de loin se trouve souvent de près)
    local rate = M.farOnly[key]
    if d > 3200 or rate and d > rate * 0.8 then return setmetatable({ M = M, cont = cont, fx = fx, fy = fy, tx = tx, ty = ty, o = o, nearMax = d > 3200 and 2500 or o.sous and 0 or 800 }, Nav.FarJob) end
    local t
    for _, x in ipairs(M.trees) do if x.key == key and hypot(x.fx - fx, x.fy - fy) < 400 then t = x break end end
    if not t then -- zone explorée : une ellipse autour du départ et de la cible, assez large pour les détours
        local G = M:snap(tx, ty, { map = o.mapTo, z = o.z })
        if #G == 0 then return nil, "cible hors des cartes" end
        local L = d * 1.7 + 900
        local roots = {}
        for i = 1, min(6, #G) do roots[i] = G[i] end
        local bound = function(id) local x, y = M:pos(id) return hypot(x - fx, y - fy) + hypot(x - tx, y - ty) < L end
        t = { key = key, fx = fx, fy = fy, tree = Nav.tree(M, roots, o.horde, bound) }
        table.insert(M.trees, 1, t)
        if #M.trees > 2 then M.trees[3] = nil end -- recherches gardées (une par cible récente)
    end
    local S, ailleurs = M:depart(fx, fy, o.mapFrom)
    if #S == 0 then return nil, "départ hors des cartes" end
    local starts = {}
    for i = 1, min(6, #S) do starts[i] = S[i] end
    return setmetatable({ M = M, cont = cont, o = o, t = t, key = key, starts = starts, ailleurs = ailleurs, fx = fx, fy = fy, tx = tx, ty = ty, horde = o.horde }, Job)
end
function Job:step(budget)
    local M = self.M
    -- détour qui sort de la zone explorée (crête, rivière) : on passe par le réseau des points de passage, comme navgrid.js
    if self.far then return self.far:step(budget) end
    local hit, busy = self.t.tree:run(self.starts, false, budget)
    if busy then return nil, "busy" end
    if not hit then
        M.farOnly = M.farOnly or {}
        M.farOnly[self.key] = hypot(self.fx - self.tx, self.fy - self.ty) -- les prochains calculs vers cette cible passent directement par le réseau
        for i = #M.trees, 1, -1 do if M.trees[i] == self.t then table.remove(M.trees, i) end end -- recherche épuisée : rendue
        self.far = setmetatable({ M = M, cont = self.cont, fx = self.fx, fy = self.fy, tx = self.tx, ty = self.ty, o = self.o, nearMax = self.o.sous and 0 or 800 }, Nav.FarJob)
        return self.far:step(budget)
    end
    local ids = self.ids or self.t.tree:path(hit)
    if budget then -- le tracé final relit les cartes traversées : elles sont reprises par tranches si elles ont été lâchées
        self.ids = ids
        for i = self.vu or 1, #ids do self.vu = i if not M:proche(ids[i]) then return nil, "busy" end end
    end
    if budget and debugprofilestop then
        self.fil = self.fil or coroutine.create(function() return straighten(M, ids, self.horde) end)
        local ok, r = avance(self.fil)
        if not ok then self.fil = nil return nil, tostring(r) end
        if coroutine.status(self.fil) ~= "dead" then return nil, "busy" end
        self.fil, ids = nil, r
    else ids = straighten(M, ids, self.horde) end
    local pts = {}
    for i = 1, #ids do -- la hauteur aussi : une rampe repasse au-dessus d'elle-même
        local x, y = M:pos(ids[i])
        local k = floor(ids[i] / NODE)
        local c = M:cluster(k)
        pts[i] = { x, y, c and zz(c, ids[i] - k * NODE) or nil }
    end
    if #pts < 2 then pts[2] = { pts[1][1], pts[1][2], pts[1][3] } end
    local k = floor(hit / NODE)
    local c = M:cluster(k)
    local depart = c and not self.ailleurs and { self.fx, self.fy, zz(c, hit - k * NODE) } or nil
    pts[1] = { self.fx, self.fy, pts[1][3] }
    pts[#pts] = { self.tx, self.ty, pts[#pts][3] }
    local yards = 0
    for i = 2, #pts do yards = yards + hypot(pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]) end
    return { pts = pts, yards = yards, depart = depart }
end
-- Longue distance : trajet sur le réseau, puis vrai chemin jusqu'au point de passage le plus loin à moins de 2 500 m ;
-- le reste suit les points de passage. refine = ce point : la flèche recalcule en l'approchant.
local FarJob = {}
FarJob.__index = FarJob
Nav.FarJob = FarJob
function FarJob:step(budget)
    if self.res == nil then
        self.co = self.co or coroutine.create(function() return farSearch(self.M, self.fx, self.fy, self.tx, self.ty, self.o) end)
        local ok, a, b = avance(self.co)
        if not ok then self.res = false return nil, tostring(a) end
        if coroutine.status(self.co) ~= "dead" then return nil, "busy" end
        self.res, self.why = a or false, b
    end
    if not self.res then return nil, self.why or "pas de chemin à pied" end
    local G = self.res.gates
    if self.near == nil then
        local j = 0
        local reach = self.nearMax or 2500
        for i = 1, #G do
            if hypot(G[i][1] - self.fx, G[i][2] - self.fy) <= reach then j = i
            elseif reach < 2500 then if j == 0 and reach > 0 then j = i end break end -- grand détour : seulement le début du trajet, jamais son retour
        end
        self.j = j
        if budget and j > 0 and not Nav.prepare(self.cont, self.fx, self.fy, G[j][1], G[j][2]) then return nil, "busy" end
        if j == 0 then self.near = false else
            local job = Nav.job(self.cont, self.fx, self.fy, G[j][1], G[j][2], { horde = self.o.horde, mapFrom = self.o.mapFrom, sous = reach < 2500 or nil })
            self.near = job or false
        end
    end
    local pts = self.debut
    if not pts then
        pts = {}
        if self.near then
            local w, why = self.near:step(budget)
            if why == "busy" then return nil, "busy" end
            if w then self.depart = w.depart for i = 1, #w.pts do pts[i] = w.pts[i] end
            else self.near, self.j = false, 0 end -- partie détaillée impossible : tous les points de passage, depuis le départ
        end
        if #pts == 0 then pts[1] = { self.fx, self.fy } end
        for i = self.j + 1, #G do pts[#pts + 1] = G[i] end
        self.debut = pts
    end
    -- dernier tronçon, du dernier point de passage à la cible : vrai chemin, sinon ligne droite
    if self.fin == nil then
        if budget and #G > 0 and not Nav.prepare(self.cont, G[#G][1], G[#G][2], self.tx, self.ty) then return nil, "busy" end
        self.fin = not self.o.sous and #G > 0 and ((self.nearMax or 2500) < 2500 or self.j == #G)
            and Nav.job(self.cont, G[#G][1], G[#G][2], self.tx, self.ty, { horde = self.o.horde, mapTo = self.o.mapTo, z = self.o.z, sous = true }) or false
    end
    if self.fin then
        local w, why = self.fin:step(budget)
        if why == "busy" then return nil, "busy" end
        if w then for i = 2, #w.pts - 1 do pts[#pts + 1] = w.pts[i] end end
    end
    pts[#pts + 1] = { self.tx, self.ty }
    local yards = 0
    for i = 2, #pts do yards = yards + hypot(pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]) end
    return { pts = pts, yards = yards, depart = self.depart, refine = self.j > 0 and self.j < #G and { G[self.j][1], G[self.j][2], min(400, hypot(G[self.j][1] - self.fx, G[self.j][2] - self.fy) / 2) } or nil }
end
-- d'un trait (tests, outils)
function Nav.walk(cont, fx, fy, tx, ty, o)
    local j, why = Nav.job(cont, fx, fy, tx, ty, o)
    if not j then return nil, why end
    return j:step(o and o.budget)
end

-- l'étage se suit dès que les cartes sont là, guide affiché ou non
if CreateFrame and UnitPosition then
    local at, chute, haut, saut, saute = 0, 0, nil, -9, false
    if hooksecurefunc and JumpOrAscendStart then hooksecurefunc("JumpOrAscendStart", function() saut = GetTime() end) end
    CreateFrame("Frame"):SetScript("OnUpdate", function(_, dt)
        at = at + dt
        if IsFalling and IsFalling() then -- l'étage se relit à l'arrivée
            if chute == 0 then saute = GetTime() - saut < 0.3 end
            chute = chute + dt
            return
        elseif chute > 0 then
            local h = 9.65 * chute * chute - (saute and 7.96 * chute or 0) -- pesanteur du jeu, élan du saut
            if h > 2.5 then haut = (haut or 0) + h end
            chute = 0
        end
        if at < 0.2 or InCombatLockdown and InCombatLockdown() then return end
        at = 0
        local x, y, _, c = UnitPosition("player")
        if x and c and not (issecretvalue and (issecretvalue(x) or issecretvalue(c))) then
            local ok, lit = pcall(Nav.suis, c, x, y, UnitOnTaxi and UnitOnTaxi("player"), IsIndoors and IsIndoors(), haut)
            if ok and lit then at = 0.2 else haut = nil end
        end
    end)
    -- un rechargement contre un mur ne fait pas oublier l'étage
    local f = CreateFrame("Frame")
    f:RegisterEvent("PLAYER_LOGIN")
    f:RegisterEvent("PLAYER_LOGOUT")
    f:SetScript("OnEvent", function(_, ev)
        if type(BigiToolsDB) ~= "table" then return end
        if ev == "PLAYER_LOGIN" then Nav.garde = BigiToolsDB.navEtage return end
        BigiToolsDB.navEtage = nil
        for c, M in pairs(MAPS) do
            local e = M.etage
            if e then
                local x, y, z
                if e.id then x, y = M:pos(e.id) local k = floor(e.id / NODE) z = zz(M:cluster(k), e.id - k * NODE) end
                BigiToolsDB.navEtage = { p = BigiToolsKey, c = c, x = e.x, y = e.y, z = e.z, cote = z and { x, y, z } or e.cote }
            end
        end
    end)
end
