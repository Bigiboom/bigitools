// Le vrai code de l'addon (collecte, liaison en direct, maîtres, infobulle, radar) dans un faux client WoW : ce qui est enregistré
// et ce que la bande affiche. Personnages inventés.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AddonUI } from "./sim/addon.mjs";

const DIR = process.env.BIGITOOLS_ADDON_TEST || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "addon", "BigiTools");
const CLIENT = `
table.maxn = table.maxn or function(t) local m = 0 for k in pairs(t) do if type(k) == "number" and k > m then m = k end end return m end
function strtrim(s) return (s:gsub("^%s+", ""):gsub("%s+$", "")) end
function strsplit(sep, s) local t = {} for p in (s .. sep):gmatch("(.-)" .. sep) do t[#t + 1] = p end return unpack(t) end
SlashCmdList = {} HOOKS = {} TICK = {}
C_Timer.NewTicker = function(_, fn) TICK[#TICK + 1] = fn end
SIM.now, SIM.level, SIM.xp, SIM.xpMax, SIM.money, SIM.map, SIM.equip = 1000, 30, 10, 100, 12345, 1422, {}
function UnitFullName() return "Testeur", "Essai" end function UnitName() return "Testeur" end function GetRealmName() return "Essai" end
function GetLocale() return "frFR" end function InCombatLockdown() return SIM.combat or false end
function GetPhysicalScreenSize() return 1920, 1080 end
function UnitClass() return "Mage", "MAGE", 8 end function UnitHealth() return 50 end function UnitHealthMax() return 100 end
UnitPower, UnitPowerMax = UnitHealth, UnitHealthMax
function UnitExists(u) return u == "party1" and SIM.group or false end function UnitGUID(u) return u == "npc" and "Creature-0-1-1-1-4321-0" or "Player-1-0001" end
function UnitIsUnit() return false end function IsInRaid() return false end function GetNumSubgroupMembers() return SIM.group and 1 or 0 end
function IsInInstance() return false, "none" end
Enum = { BagIndex = { Keyring = -1, ReagentBag = 5, CharacterBankTab_9 = 14 } }
CONT = {} -- [sac] = { taille, { [case] = { id, nombre } } }
C_Container.GetContainerNumSlots = function(b) return CONT[b] and CONT[b][1] or 0 end
C_Container.GetContainerNumFreeSlots = function() return 1 end
C_Container.GetContainerItemInfo = function(b, s) local i = CONT[b] and CONT[b][2][s] return i and { itemID = i[1], stackCount = i[2], hyperlink = "|Hitem:" .. i[1] .. "::|h[o]|h" } end
LOG = {} C_QuestLog.GetNumQuestLogEntries = function() return #LOG end C_QuestLog.GetInfo = function(i) return LOG[i] end C_QuestLog.IsFailed = function() return false end
C_QuestLog.GetNumQuestWatches = function() return 0 end
C_Map.GetPlayerMapPosition = function() return { GetXY = function() return 0.4, 0.5 end } end
SENT = {} C_ChatInfo = { SendAddonMessage = function(_, m) SENT[#SENT + 1] = m return SIM.refuse and 3 or 0 end }
`;
// cadres : la couleur de chaque case est gardée, et les fonctions accrochées aux infobulles
const FRAMES = `
local cf = CreateFrame
CreateFrame = function(k, n, p) local o = cf(k, n, p)
  for _, m in ipairs({ "GetLeft", "GetTop", "GetWidth", "GetHeight" }) do o[m] = function() return 8 end end
  local ct = o.CreateTexture
  o.CreateTexture = function(s, ...) local t = ct(s, ...) t.SetColorTexture = function(_, r, g, b) t.k = r * 4 + g * 2 + b DRAWN = (DRAWN or 0) + 1 end if n == "BigiToolsLiveStrip" then CELLS = CELLS or {} CELLS[#CELLS + 1] = t end return t end
  return o end
`;
function load(files, before = "") {
  const a = new AddonUI();
  a.run(CLIENT + FRAMES + before);
  for (const f of files) a.run(fs.readFileSync(path.join(DIR, `${f}.lua`), "utf8").replace(/\r/g, ""), `${f}.lua`);
  return a;
}
const ME = 'BigiToolsDB.chars["Testeur-Essai"]';
const collect = (db = "") => { const a = load(["BigiTools"], db); a.run('Fire("ADDON_LOADED", "BigiTools") Fire("PLAYER_ENTERING_WORLD")'); return a; };

test("banque : jamais remplacée par le trousseau, ni par une lecture vide à la fermeture", () => {
  const a = collect('CONT[0] = { 16, {} } CONT[-1] = { 4, { [1] = { 7146, 1 } } }');
  assert.equal(a.run(`return ${ME}.bank == nil`), true, "banque jamais ouverte : rien d'enregistré");
  assert.equal(a.run(`return ${ME}.bags[-2].items[1].id`), 7146, "trousseau rangé en -2");
  a.run('CONT[6] = { 98, { [3] = { 2589, 20 } } } Fire("BANKFRAME_OPENED")');
  assert.equal(a.run(`return ${ME}.bank[6].items[1].id`), 2589);
  assert.equal(a.run(`return ${ME}.bank[-1] == nil`), true);
  a.run('SIM.combat = true Fire("BAG_UPDATE_DELAYED") SIM.combat = false CONT[6] = { 98, {} } Fire("BANKFRAME_CLOSED")');
  assert.equal(a.run(`return ${ME}.bank[6].items[1].id`), 2589, "cases vides rendues à la fermeture : ignorées");
  a.run('CONT[6] = nil Fire("BAG_UPDATE_DELAYED")');
  assert.equal(a.run(`return ${ME}.bank[6].items[1].id`), 2589, "banque fermée : pas relue");
});

test("banque : un ancien relevé qui ne contient que le trousseau est retiré", () => {
  const a = collect('BigiToolsDB = { chars = { ["Testeur-Essai"] = { ts = { bank = 5 }, bank = { [-1] = { size = 4, items = {} } } } } }');
  assert.equal(a.run(`return ${ME}.bank == nil and ${ME}.ts.bank == nil`), true);
});

test("journal : une quête sous un titre replié est gardée tant qu'elle est en cours", () => {
  const a = collect('SIM.log[11] = { complete = false, objectives = {} } LOG = { { isHeader = true, title = "Zone" }, { questID = 11, title = "Une quête", level = 5 } }');
  assert.equal(a.run(`return #${ME}.quests`), 1);
  a.run('LOG = { { isHeader = true, title = "Zone", isCollapsed = true } } SIM.log[11].complete = true Fire("QUEST_LOG_UPDATE")');
  assert.equal(a.run(`return ${ME}.quests[1].complete`), true, "gardée, état relu");
  a.run('SIM.log[11] = nil Fire("QUEST_LOG_UPDATE")');
  assert.equal(a.run(`return #${ME}.quests`), 0, "rendue : retirée");
});

test("métier d'un autre joueur ouvert par un lien : pas enregistré", () => {
  const ts = `C_TradeSkillUI = { IsTradeSkillLinked = function() return LINKED end, GetBaseProfessionInfo = function() return { professionName = "Couture", skillLevel = 10, maxSkillLevel = 75 } end,
    GetAllRecipeIDs = function() return { 1 } end, GetRecipeInfo = function() return { learned = true, name = "Une recette" } end }`;
  const a = collect(ts);
  a.run('LINKED = true Fire("TRADE_SKILL_SHOW")');
  assert.equal(a.run(`return next(${ME}.professions) == nil`), true);
  a.run('LINKED = false Fire("TRADE_SKILL_UPDATE")');
  assert.equal(a.run(`return ${ME}.professions.Couture.rank`), 10);
});

test("maîtres : ordre des valeurs de Forever, et anciens relevés faux retirés", () => {
  const a = load(["Trainer"], `BigiToolsDB = { trainer = { ["Sort|available"] = {}, ["Bon|Rang 2"] = {} }, chars = { ["Testeur-Essai"] = {}, B = { classTrainer = { services = { { cat = 136043 } } } } } }
    function GetNumTrainerServices() return 2 end function GetTrainerServiceCost() return 900 end function GetTrainerServiceLevelReq() return 20 end
    function GetTrainerServiceInfo(i) if i == 1 then return "Titre", "header", nil, 0, nil end return "Boule de feu", "available", 135812, 20, "Rang 4" end`);
  a.run('Fire("TRAINER_SHOW")');
  assert.equal(a.run('return BigiToolsDB.trainer["Boule de feu|Rang 4"].cost'), 900);
  assert.equal(a.run('return BigiToolsDB.trainer["Sort|available"] == nil and BigiToolsDB.trainer["Bon|Rang 2"] ~= nil and BigiToolsDB.chars.B.classTrainer == nil'), true);
  const s = `${ME}.classTrainer.services`;
  assert.equal(a.run(`return #${s} .. ${s}[1].cat .. ${s}[1].sub`), "1availableRang 4");
});

test("infobulle : le même objet s'affiche à nouveau après effacement, même sur une infobulle d'un autre addon", () => {
  const a = load(["Tooltip"], `Enum.TooltipDataType = { Item = 0 } TooltipDataProcessor = { AddTooltipPostCall = function(_, fn) POST = fn end }
    BigiToolsItems = { m = { x = { [55] = { 12345, 1, 17 } } } } TT = CreateFrame("GameTooltip") N = 0 TT.AddDoubleLine = function() N = N + 1 end TT.HookScript = function(_, e, fn) CLEAR = fn end`);
  a.run("POST(TT, { id = 55 }) POST(TT, { id = 55 })");
  assert.equal(a.run("return N"), 1);
  a.run("CLEAR(TT) POST(TT, { id = 55 })");
  assert.equal(a.run("return N"), 2);
  assert.equal(a.run('return rawget(TT, "__btID") == nil'), true);
});

// Lecture de la bande : même format que l'app (en-tête de Live.lua)
function decode(a) {
  const k = a.run("local t = {} for i, c in ipairs(CELLS) do t[i] = tostring(math.floor(c.k)) end return table.concat(t)");
  const bits = [...k.slice(4)].map((c) => Number(c).toString(2).padStart(3, "0")).join("");
  let p = 0, sum = 0;
  const f = (n) => { const v = parseInt(bits.slice(p, p + n), 2); p += n; sum += v; return v; };
  const version = f(4), page = f(4), core = [16, 10, 10, 6, 7, 4, 7, 7, 1, 1, 1, 1, 20, 1].map(f), at = p;
  const out = { version, page, map: core[0], recs: [] };
  if (page === 5) for (let t = f(3); t; t = f(3)) {
    if (t === 1) out.recs.push({ t, bag: f(4), slot: f(6), id: f(20), n: f(10) });
    else if (t === 2) out.recs.push({ t, bag: f(4), size: f(6) });
    else if (t === 3) { const r = { t, id: f(20), done: f(1), obj: [] }; for (let n = f(3); n; n--) r.obj.push([f(8), f(8)]); out.recs.push(r); }
    else if (t === 4) out.recs.push({ t, id: f(20) });
    else if (t === 5) out.recs.push({ t, what: f(1), gen: f(4) });
    else if (t === 6) out.recs.push({ t, what: f(1), gen: f(4), prune: f(1) });
    else { f(2); break; }
  }
  out.seq = parseInt(bits.slice(at + 480, at + 488), 2);
  out.check = parseInt(bits.slice(at + 488, at + 504), 2);
  return out;
}
const live = (extra = "") => { const a = load(["Live"], `BigiToolsDB = {} for b = 0, 4 do CONT[b] = { 24, {} } for s = 1, 24 do CONT[b][2][s] = { 1000 + b * 100 + s, 1 } end end ${extra}`); a.run('Fire("PLAYER_LOGIN") STRIP = BigiToolsLiveStrip'); return a; };
const step = (a) => { a.run("SIM.now = SIM.now + 0.21 STRIP.scripts.OnUpdate(STRIP, 0.21)"); return decode(a); };

test("bande : un changement de sac en plein envoi complet n'est jamais perdu", () => {
  for (const wait of [2, 7, 12, 14, 15, 16, 18, 25]) {
    const a = live();
    for (let i = 0; i < wait; i++) step(a);
    a.run('CONT[0][2][5] = { 77777, 3 } Fire("BAG_UPDATE_DELAYED")');
    let n = 0;
    for (let i = 0; i < 60 && !n; i++) n = step(a).recs.find((r) => r.t === 1 && r.bag === 0 && r.slot === 5 && r.id === 77777)?.n || 0;
    assert.equal(n, 3, `changement après ${wait} images`);
  }
});

test("bande : toutes les cases de sac arrivent, et seules les cases changées sont redessinées", () => {
  const a = live(), got = new Set();
  let seq = null;
  for (let i = 0; i < 60; i++) {
    const v = step(a);
    assert.equal(v.version, 4); assert.equal(v.map, 1422);
    if (seq !== null) assert.equal(v.seq, (seq + 1) % 256);
    seq = v.seq;
    for (const r of v.recs) if (r.t === 1 && r.id === 1000 + r.bag * 100 + r.slot) got.add(`${r.bag}:${r.slot}`);
  }
  assert.equal(got.size, 120);
  a.run("DRAWN = 0"); for (let i = 0; i < 20; i++) step(a);
  assert.ok(a.run("return DRAWN") / 20 < 80, `${a.run("return DRAWN") / 20} cases redessinées par image`);
});

test("bande coupée : le menu ne la rallume pas, et tout est renvoyé à sa remise en route", () => {
  const a = live("BigiToolsDB.live = false");
  a.run("BigiToolsLive.SetPreview(true)");
  assert.equal(a.run("return STRIP.shown"), true, "aperçu tant que le menu est ouvert");
  a.run("BigiToolsLive.SetMoving(true) BigiToolsLive.SetMoving(false) BigiToolsLive.SetPreview(false)");
  assert.equal(a.run("return STRIP.shown"), false);
  a.run("BigiToolsLive.Toggle(true)");
  const got = new Set(); for (let i = 0; i < 40; i++) for (const r of step(a).recs) if (r.t === 1) got.add(`${r.bag}:${r.slot}`);
  assert.equal(got.size, 120);
});

test("groupe : un envoi refusé par le jeu est refait", () => {
  const a = live("SIM.log[11] = { complete = false } LOG = { { questID = 11 } }");
  a.run('SIM.group, SIM.refuse = true, true Fire("GROUP_ROSTER_UPDATE") SENT = {} SIM.refuse = false SIM.now = SIM.now + 11 for _, f in ipairs(TICK) do f() end');
  assert.equal(a.run('return table.concat(SENT, " ")'), "1C 1Q|11:0");
});

test("bande : perso connecté et guide chargé reconnus par l'app", async () => {
  const { liveParse, liveHash } = await import("../../app/renderer/livecodec.js");
  const a = live('BigiToolsKey = "Bôb-Ici Là" BigiToolsSteps = { Plan = function() return PLAN end } PLAN = { id = "h--56-58-western" }');
  const read = () => { // vraie lecture de l'app : une page mal formée serait refusée par la somme de contrôle
    a.run("SIM.now = SIM.now + 0.21 STRIP.scripts.OnUpdate(STRIP, 0.21)");
    const k = a.run("local t = {} for i, c in ipairs(CELLS) do t[i] = tostring(math.floor(c.k)) end return table.concat(t)");
    return liveParse([...k.slice(4)].flatMap((c) => [...Number(c).toString(2).padStart(3, "0")].map(Number)), 4);
  };
  const next = () => { for (let i = 0; i < 60; i++) { const s = read(); assert.ok(s); if (s.page === 8) return s.pageVals; } };
  assert.deepEqual(next(), { who: liveHash("Bôb-Ici Là"), plan: liveHash("h--56-58-western") });
  a.run("PLAN = nil");
  assert.equal(next().plan, 0);
});

test("/reload juste après une action ou en combat : le dernier état est enregistré ; à la déconnexion, l'ancien est gardé", () => {
  const init = 'CONT[0] = { 16, { [1] = { 25, 1 } } } ATTENTE = {}';
  for (const combat of [false, true]) {
    const a = collect(init); a.run(`C_Timer.After = function(_, fn) ATTENTE[#ATTENTE + 1] = fn end SIM.combat = ${combat} SIM.money = 99999 CONT[0][2][2] = { 2589, 3 }`);
    a.run('Fire("PLAYER_MONEY") Fire("BAG_UPDATE_DELAYED")'); assert.equal(a.run(`return ${ME}.money`), 12345);
    a.run('Fire("PLAYER_LEAVING_WORLD") Fire("PLAYER_LOGOUT")'); assert.equal(a.run(`return ${ME}.money`), 99999); assert.equal(a.run(`return #${ME}.bags[0].items`), 2);
  }
  const b = collect(init); b.run('C_Timer.After = function() end Fire("PLAYER_MONEY") Fire("BAG_UPDATE_DELAYED") SIM.money = 0 SIM.xpMax = 0 CONT = {} Fire("PLAYER_LEAVING_WORLD")');
  assert.equal(b.run(`return ${ME}.money`), 12345); assert.equal(b.run(`return #${ME}.bags[0].items`), 1);
});

test("sacs : un objet lié est noté comme tel", () => {
  const a = collect('CONT[0] = { 16, { [1] = { 25, 1 }, [2] = { 26, 1 } } } local f = C_Container.GetContainerItemInfo C_Container.GetContainerItemInfo = function(b, s) local i = f(b, s) if i then i.isBound = s == 1 end return i end');
  assert.equal(a.run(`return ${ME}.bags[0].items[1].bound`), true); assert.equal(a.run(`return ${ME}.bags[0].items[2].bound == nil`), true); assert.equal(a.run(`return ${ME}.guid`), "Player-1-0001");
});

test("groupe : quête sous un titre replié jamais annoncée disparue ; objectif au-delà de 255 jamais fini trop tôt", () => {
  const a = live('SIM.log[11] = { complete = false, objectives = { { numFulfilled = 260, numRequired = 300 } } } LOG = { { questID = 11 } } SIM.group = true');
  const tour = () => a.run('SENT = {} SIM.now = SIM.now + 11 for _, f in ipairs(TICK) do f() end Fire("QUEST_LOG_UPDATE") SIM.now = SIM.now + 11 for _, f in ipairs(TICK) do f() end return table.concat(SENT, " ")');
  a.run('Fire("GROUP_ROSTER_UPDATE")'); a.run('for _, f in ipairs(TICK) do f() end'); assert.match(a.run('return table.concat(SENT, " ")'), /11:0:220\/255/);
  a.run('LOG = { { isHeader = true, title = "Zone", isCollapsed = true } }'); assert.doesNotMatch(tour(), /11:-/);
  a.run('SIM.log[11] = nil LOG = {}'); assert.match(tour(), /11:-/);
});

test("bande : l'état lié d'une case est transmis et relu par l'app ; sans réponse du jeu, rien n'est affirmé", async () => {
  const { liveParse } = await import("../../app/renderer/livecodec.js");
  const a = live('local f = C_Container.GetContainerItemInfo C_Container.GetContainerItemInfo = function(b, s) local i = f(b, s) if i and s <= 2 then i.isBound = s == 1 end return i end'), vus = new Map();
  const lire = () => { a.run("SIM.now = SIM.now + 0.21 STRIP.scripts.OnUpdate(STRIP, 0.21)"); const k = a.run("local t = {} for i, c in ipairs(CELLS) do t[i] = tostring(math.floor(c.k)) end return table.concat(t)");
    const st = liveParse([...k.slice(4)].flatMap((c) => [...Number(c).toString(2).padStart(3, "0")].map(Number)), 4); assert.ok(st, "page lue"); for (const r of st.records || []) if (r.type === 1 && r.bag === 0) vus.set(r.slot, [r.item, r.lie]); };
  for (let i = 0; i < 60; i++) lire();
  assert.deepEqual([vus.get(1), vus.get(2), vus.get(3)], [[1001, 1], [1002, 0], [1003, undefined]]);
  a.run('local f = C_Container.GetContainerItemInfo C_Container.GetContainerItemInfo = function(b, s) local i = f(b, s) if i then i.isBound = true end return i end Fire("BAG_UPDATE_DELAYED")'); for (let i = 0; i < 60; i++) lire();
  assert.deepEqual(vus.get(2), [1002, 1], "devenu lié sans changer de case");
});

test("serveur et type de serveur relevés : ils désignent l'hôtel des ventes", () => {
  const regles = (l) => collect(`Enum.GameRule = { PvPRuleset = 1, RPRuleset = 2, HardcoreRuleset = 3 } function RegionalUniqueNamesEnabled() return true end C_GameRules = { IsGameRuleActive = function(r) return (${l})[r] == true end }`);
  for (const [l, v] of [["{ true }", "PvP"], ["{ true, true }", "RPPvP"], ["{ nil, true }", "RP"], ["{ nil, nil, true }", "HC"], ["{}", "PvE"]]) { const a = regles(l); assert.equal(a.run(`return ${ME}.regles`), v); assert.equal(a.run(`return ${ME}.serveur`), "Essai"); }
  assert.equal(collect().run(`return ${ME}.regles == nil`), true, "client sans ces règles : non dit");
});
