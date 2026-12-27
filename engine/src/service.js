// Service local pour l'app : requêtes JSON ligne par ligne sur stdin/stdout + surveillance des fichiers du jeu.
// Entrée  : {"id":1,"method":"character","params":{...}}
// Sortie  : {"id":1,"result":...} | {"id":1,"error":"..."} | {"event":"updated","data":...}
import fs from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import readline from "node:readline";
import v8 from "node:v8";
import vm from "node:vm";
import * as K from "./knowledge.js";
import { tooltip } from "./wowhead.js";
import { AMI_BNET, ingestAll, etatImport, retirePerso, themeDuJeu } from "./ingest.js";
import { savedVariablesDirs, GAME_DB, ROOT, DATA_DIR } from "./paths.js";
import { downloadSources, buildGameDB, termineSources, SOURCE_COUNT } from "./gamedata.js";
import * as A from "./addons.js";
import * as MAP from "./maps.js";
import * as DMAP from "./dungeonmaps.js";
import * as DMM from "./dungeonminimap.js";
import * as CAVES from "./caves.js";
import * as GUIDES from "./guides.js";
import * as PLAN from "./guideplan.js";
import * as NAVPACK from "./navpack.js";
import { pathsIdle, releasePaths, walkPath } from "./pathing.js";
import { dropPaths } from "./pathcache.js";
import * as POI from "./pois.js";
import * as DG from "./dungeons.js";
import * as AC from "./acces.js";
import * as INV from "./inventory.js";
import * as PR from "./prices.js";
import * as MK from "./market.js";
import * as BIS from "./bis.js";
import * as OB from "./obtain.js";
import * as PRO from "./professions.js";
import * as TR from "./travel.js";
import * as UP from "./updates.js";
import * as LOGS from "./logs.js";
import * as ACC from "./account.js";
import * as QR from "./questrewards.js";
import * as NEEDS from "./needs.js";
import * as TIPS from "./itemtips.js";
import * as LIVEO from "./liveoverlay.js";
import * as RES from "./resume.js";
import * as DM from "./dungeonmode.js";
import * as GOAL from "./goal.js";
import * as DET from "./detours.js";
import { WOW_DIR } from "./paths.js";
import { NO_GAME_DB } from "./db.js";
import { refreshPack } from "./packs.js";
import { creePause } from "./pause.js";
import { jeuOuvert } from "./bigiui.js";

const send = (o) => process.stdout.write(JSON.stringify(o) + "\n");
const PAUSE = creePause(); // remplacement du dossier AddOns par l'app : voir pause.js
// échange d'addons coupé au milieu (arrêt brutal) : l'ancien dossier est remis avant toute autre chose
try { const r = A.repareEchange(); if (r.length) process.stderr.write(`addons remis après une coupure : ${r.join(", ")}\n`); } catch (e) { send({ event: "error", data: `addon à remettre en place : ${e.message || e}` }); }
// tables du jeu téléchargées en entier, bascule coupée : terminée
try { termineSources(); } catch (e) { send({ event: "error", data: `tables du jeu à remettre en place : ${e.message || e}` }); }
// base du jeu reconstruite mais pas encore installée (fichier occupé à ce moment-là) : installée avant toute lecture
UP.swapPendingGameDB();

// ---------------------------------------------------------------- ingestion + surveillance
let lastIngestAt = null, reessai = null, rates = "", tours = 0;
const importsRates = new Map(); // fichier du jeu -> cause : ses données restent celles du dernier import réussi
function runIngest(force = false) {
  if (PAUSE.differe("relevé", () => runIngest(force))) return {};
  const tout = ingestAll({ force, log: null }), report = Object.fromEntries(Object.entries(tout).filter(([, r]) => r.lus));
  lastIngestAt = Date.now();
  importsRates.clear(); for (const r of Object.values(tout)) for (const e of r.echecs || []) importsRates.set(e.file, e.error);
  clearTimeout(reessai);
  const vus = importsRates.size ? JSON.stringify([...importsRates].map(([f, cause]) => [f, cause, mtimeOf(f)])) : "", change = vus !== rates;
  tours = change ? 0 : tours + 1; rates = vus;
  if (change) send({ event: "importRate", data: [...importsRates].map(([f, cause]) => ({ file: path.basename(f), cause })) });
  if (importsRates.size) reessai = setTimeout(relit, Math.min(60000 * 2 ** tours, 30 * 60000)); // le disque a pu être libéré ; même fichier, même échec : de plus en plus espacé
  if (Object.keys(report).length) { INV.invalidateHoldings(); send({ event: "updated", data: report }); }
  runLogs();
  if (Object.keys(report).length || !needsDone) runNeeds();
  if (report["BigiTools.lua"]) { for (const [k, g] of planGuide) { gameGuide.set(k, g); planNotice(k); } } // /reload : le jeu a relu le plan
  if (report["BigiTools.lua"] || !planMark.size) planAll();
  return report;
}
// guide en cours -> addon (Plan.lua, lu par le jeu à la connexion ou au /reload) : refait quand le guide ou sa progression change,
// et après chaque /reload (étapes validées en jeu reprises d'abord). Un seul calcul à la fois, les demandes suivantes attendent.
let planChain = Promise.resolve();
const planMark = new Map(); // perso -> état du fichier de progression au dernier plan
const mtimeOf = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
const planState = (key) => `${mtimeOf(GUIDES.progressFile(key))}|${mtimeOf(PLAN.planFile())}`;
// Le jeu ne lit Plan.lua qu'au /reload : on retient le guide écrit pour chaque perso, et celui que le jeu avait à son dernier
// /reload. Différents = l'app affiche « fais /reload » (événement « plan »).
// La liaison en direct, quand elle est lue, donne la réponse exacte (page 8 de Live.lua) ; ceci sert à défaut.
const planGuide = new Map(), planIds = new Map(), gameGuide = new Map([...PLAN.planOnDisk()].map(([k, g]) => [k, g.title]));
const planInfo = (key) => (planGuide.has(key) ? { key, guide: planGuide.get(key), ids: planIds.get(key) || [], game: gameGuide.get(key) ?? null, reload: planGuide.get(key) !== (gameGuide.get(key) ?? null) } : null);
const planNotice = (key) => send({ event: "plan", data: planInfo(key) });
function planWrite(p) {
  if (PAUSE.differe(`guide ${p.key}`, () => planSoon(p))) return Promise.resolve({ ok: false });
  const job = async () => {
    const r = await PLAN.writePlan(p);
    planMark.set(p.key, planState(p.key));
    if (r?.ok) { planGuide.set(p.key, r.guide || null); planIds.set(p.key, r.ids || []); planNotice(p.key); }
    return r;
  };
  const run = PAUSE.suit("guide en jeu", planChain.then(job, job));
  planChain = run.catch(() => {});
  restSoon();
  return run;
}
// plans finis : la mémoire des calculs de chemins (plusieurs centaines de Mo) est rendue au système
let restTimer = null;
function restSoon() {
  clearTimeout(restTimer);
  restTimer = setTimeout(() => planChain.then(async () => {
    if (planTimers.size) return restSoon();
    await releasePaths(); dropPaths(); collect();
  }), 20000);
}
const collect = () => { try { v8.setFlagsFromString("--expose-gc"); vm.runInNewContext("gc")(); } catch { /* le ramassage normal suffira */ } };
// itinéraires demandés hors des plans (suivi du guide, carte) : même chose après 20 s sans recherche
setInterval(() => { if (pathsIdle(20000)) releasePaths()?.then(collect, () => {}); }, 10000).unref();
const planTimers = new Map();
function planSoon(p, ms = 1500) {
  if (!p?.key) return;
  clearTimeout(planTimers.get(p.key));
  planTimers.set(p.key, setTimeout(() => { planTimers.delete(p.key); planWrite(p).catch((e) => rate("guide en jeu", e)); }, ms));
}
// progression changée ailleurs (assistant IA), addon réinstallé : vu pendant le suivi, au plus une fois toutes les 20 s
let planSeenAt = 0;
function planCheck(p) {
  if (Date.now() - planSeenAt < 20000 || planTimers.has(p.key)) return;
  planSeenAt = Date.now();
  if (planMark.get(p.key) !== planState(p.key)) planSoon(p, 500);
}
// cartes de marche de la flèche (addons BigiTools_Nav_*, navpack.js) : écrites une fois par lancement, refaites seulement si les
// cartes livrées ont changé. Prises en compte au prochain lancement du jeu (nouvel addon) ou /reload (mise à jour).
let navPacked = false;
function navPack() {
  if (navPacked) return;
  const dir = path.join(WOW_DIR, "Interface", "AddOns");
  if (!fs.existsSync(path.join(dir, "BigiTools", "Nav3D", "Backend3D.lua"))) return; // addon absent, ou trop ancien pour lire ces cartes : les siennes restent
  navPacked = true;
  setTimeout(() => { if (PAUSE.differe("cartes", navPack)) { navPacked = false; return; } try { NAVPACK.packAll(dir); } catch (e) { navPacked = false; send({ event: "error", data: `cartes de la flèche : ${e.message || e}` }); } }, 4000);
}
setInterval(navPack, 30000).unref(); // addon installé ou mis à jour pendant que l'app est ouverte
function planAll() {
  navPack();
  for (const { key, data } of K.dbs().P.prepare("SELECT key, data FROM character").all()) {
    try {
      GUIDES.guideSyncGame({ key, runs: JSON.parse(data || "{}").guideRuns });
      if (GUIDES.guideCurrent(key)) planSoon({ key }, 3000);
    } catch (e) { send({ event: "error", data: `guide en jeu : ${e.message || e}` }); }
  }
}
const guideDo = (fn) => (p) => { const r = fn(p); if (r?.then) return r.then((x) => { planSoon(p); return x; }); planSoon(p); return r; };
// besoins de chaque perso pour le radar de groupes de l'addon (Needs.lua, lu au prochain /reload)
let needsBusy = false, needsDone = false, needsEncore = false;
// fichier de l'addon pas écrit (disque plein, dossier protégé) : l'ancien reste, et l'app le dit
const rate = (quoi, e) => { send({ event: "error", data: `${quoi} : ${e.message || e}` }); if (e.code && e.syscall) send({ event: "ecriture", data: { quoi, plein: e.code === "ENOSPC", code: e.code } }); };
const runNeeds = () => (PAUSE.differe("besoins", runNeeds) ? null : PAUSE.suit("infos pour l'addon", writeNeedsAndTips()));
async function writeNeedsAndTips() {
  if (needsBusy) { needsEncore = true; return; } // relevé arrivé pendant l'écriture : refaite juste après, avec lui
  needsBusy = true;
  try { await NEEDS.writeNeeds(); needsDone = true; } catch (e) { rate("radar de groupes", e); }
  try { await TIPS.writeItemTips(); } catch (e) { rate("infobulle d'objet", e); }
  finally { needsBusy = false; }
  if (needsEncore) { needsEncore = false; await runNeeds(); }
}
// journaux du jeu (écrits à la fermeture du jeu) : lus en tâche de fond, puis MP et butin rangés par perso
let logsBusy = false;
const runLogs = () => (PAUSE.differe("journaux", runLogs) ? null : PAUSE.suit("journaux du jeu", readLogs()));
async function readLogs() {
  if (logsBusy) return;
  logsBusy = true;
  try {
    const r = await LOGS.ingestLogs();
    if (r.sessions || r.whispers || r.loot) send({ event: "updated", data: { logs: r } });
  } catch (e) { send({ event: "error", data: `journaux : ${e.message || e}` }); }
  finally { logsBusy = false; }
}
// Dossiers écrits par le jeu. Sur un jeu neuf, ils n'apparaissent qu'à la première connexion : recherchés toutes les 15 s.
const suivis = new Map();
function suit(dir, quand) {
  if (suivis.has(dir) || !fs.existsSync(dir)) return false;
  try {
    const w = fs.watch(dir, (_, file) => quand(file && path.basename(String(file))));
    w.on("error", () => { w.close(); suivis.delete(dir); }); // dossier supprimé ou renommé
    suivis.set(dir, w);
    return true;
  } catch { return false; } // dossier inaccessible
}
let lt = null;

const WATCHED = new Set(["BigiTools.lua", "Grimoire.lua", "Auctionator.lua", "WIM.lua", "BIGILUA.lua"]);
let timer = null;
const relit = () => { clearTimeout(timer); timer = setTimeout(() => { try { runIngest(); } catch (e) { send({ event: "error", data: String(e.message || e) }); clearTimeout(reessai); reessai = setTimeout(relit, Math.min(60000 * 2 ** tours++, 30 * 60000)); } }, 2000); }; // import entier en échec : repris aussi, de plus en plus espacé
function suitJeu(debut) {
  let l = []; try { l = savedVariablesDirs(); } catch { /* dossier illisible */ }
  for (const dir of l) if (suit(dir, (f) => { if (!f || WATCHED.has(f)) relit(); }) && !debut) relit();
  if (suit(path.join(WOW_DIR, "Logs"), (f) => { if (/^WoW(Combat|Chat)Log/i.test(f || "")) { clearTimeout(lt); lt = setTimeout(runLogs, 5000); } }) && !debut) runLogs();
}
suitJeu(true); setInterval(() => suitJeu(false), Number(process.env.BIGITOOLS_SUIVI || 15000));

// ---------------------------------------------------------------- infobulles en file d'attente (4 en parallèle)
const queue = [];
let active = 0;
function tooltipQueued(kind, id) {
  return new Promise((resolve, reject) => {
    queue.push({ kind, id, resolve, reject });
    pump();
  });
}
function pump() {
  while (active < 4 && queue.length) {
    const job = queue.shift();
    active++;
    tooltip(job.kind, job.id).then(job.resolve, job.reject).finally(() => { active--; pump(); });
  }
}

function status() {
  const files = [];
  for (const dir of savedVariablesDirs()) {
    for (const f of WATCHED) {
      const p = path.join(dir, f);
      if (!fs.existsSync(p)) continue;
      const lu = etatImport(K.dbs().P, p)?.mtime, echec = importsRates.get(p); // lu : date du relevé réellement importé
      files.push({ file: f, modified: fs.statSync(p).mtime.toISOString(), lu: lu ? new Date(lu).toISOString() : null, ...(echec && { echec }) });
    }
  }
  return { files, lastIngestAt: lastIngestAt && new Date(lastIngestAt).toISOString(),
    gameDbBuilt: fs.existsSync(GAME_DB) ? fs.statSync(GAME_DB).mtime.toISOString() : null, markets: K.ahList(),
    game: { ...UP.gameDataState(), job: gameJob, ...gameCounts() } };
}
// contenu de la base : quêtes et sorts détaillés (0 sorts = base d'avant la 0.13.8)
function gameCounts() {
  try { const { G } = K.dbs(); return { quests: G.prepare("SELECT count(*) n FROM quest").get().n, spells: G.prepare("SELECT 1 FROM sqlite_master WHERE name = 'spell_info'").get() ? G.prepare("SELECT count(*) n FROM spell_info").get().n : 0 }; }
  catch { return {}; }
}

const METHODS = {
  status,
  ingest: ({ force } = {}) => runIngest(!!force),
  characters: () => K.listCharacters(),
  characterRemove: ({ key }) => { const ok = retirePerso(K.dbs().P, String(key || "")); INV.invalidateHoldings(); return { ok }; },
  continent: ({ mapID }) => K.continentOf(mapID),
  themeDuJeu: ({ key } = {}) => themeDuJeu(key),
  ping: () => true, // surveillance du moteur par l'app
  engineOptions: ({ hotfix }) => { process.env.BIGITOOLS_HOTFIX = hotfix ? "1" : "0"; return true; },
  rebuildGame: async () => { // même chemin que la mise à jour automatique (progression, état enregistré)
    const r = await runGame(true);
    if (r.gameDataError) throw new Error(r.gameDataError);
    if (!fs.existsSync(GAME_DB)) throw new Error(NO_GAME_DB);
    return { ...status(), attente: r.gameData?.installed === false };
  },
  gameCheck: async () => { const r = await runGame(false); if (!r.gameData?.installed) runHotfixes(); return { ...r, status: status() }; }, // « Vérifier maintenant »
  character: ({ key, sections } = {}) => K.getCharacter(key, sections),
  rawCharacter: ({ key } = {}) => {
    const k = K.resolveChar(key);
    const r = k && K.dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(k);
    if (!r) return null;
    const d = JSON.parse(r.data);
    return { ...d, professions: K.currentProfessions(d) }; // sans les métiers abandonnés
  },
  history: ({ key, section, days }) => K.characterHistory(key, section, days ?? 30),
  events: ({ key, days }) => K.charEvents(key, days ?? 30),
  findItem: ({ query }) => K.findItem(query),
  accountDashboard: () => ACC.accountDashboard(),
  questRewards: ({ id }) => QR.questRewards(id),
  resumeFor: ({ key }) => RES.resumeFor(key),
  goalStatus: ({ key }) => GOAL.goalStatus(key),
  setGoal: ({ key, kind, target, label }) => GOAL.setGoal(key, { kind, target, label }),
  clearGoal: ({ key }) => GOAL.clearGoal(key),
  dungeonForInstance: ({ map }) => DM.dungeonForInstance(map),
  dungeonMode: ({ key, nameEn }) => DM.dungeonMode(key, nameEn),
  whoKnows: ({ query }) => ACC.whoKnows(query),
  sessions: ({ key, limit }) => LOGS.sessions(K.resolveChar(key), { limit }),
  inventoryView: ({ key, where }) => INV.inventoryView(key, where),
  itemMarket: ({ id, key }) => INV.itemMarket(id, key),
  tsmStatus: ({ key } = {}) => ({ ...PR.tsmStatus(), ...(key ? { marche: INV.marcheTsm(key) } : {}) }),
  // bande de pixels : où la lire (menu de l'addon), et sacs / quêtes reçus en direct
  liveGeo: () => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "live-geo.json"), "utf8")); } catch { return null; } },
  liveOverlay: (p) => LIVEO.liveOverlay(p),
  marketOpps: ({ key, kind }) => MK.opportunities({ key, kind }),
  marketCrafts: ({ key, mode }) => MK.crafts({ key, mode }),
  stockToSell: () => MK.stockToSell(),
  itemCard: ({ id, key }) => MK.itemCard(id, { key }),
  bisForChar: ({ key, spec, phase }) => BIS.bisForChar(key, { spec, phase }),
  upgradesForChar: ({ key, spec }) => BIS.upgradesForChar(key, { spec }),
  howToGet: ({ id, key }) => OB.howToGet(id, key),
  accountOverview: () => INV.accountOverview(),
  search: ({ text, kind, limit }) => K.search(text, kind, limit ?? 15),
  quest: ({ id }) => K.questInfo(id),
  npc: ({ id }) => K.npcInfo(id),
  item: ({ id }) => K.itemInfo(id),
  object: ({ id }) => K.objectInfo(id),
  flights: ({ query }) => K.flights(query),
  markets: () => K.ahList(),
  price: ({ query, days, ah }) => K.priceLookup(query, { days: days ?? 60, ah }),
  deals: ({ ah, minDrop, limit } = {}) => K.deals({ ah, minDrop, limit }),
  whispers: (p = {}) => K.whispers(p),
  contacts: ({ key } = {}) => K.whisperContacts({ charKey: key ? K.resolveChar(key) : null }),
  tooltip: ({ kind, id }) => tooltipQueued(kind, id),
  screenFacts: ({ facts, key }) => K.screenFacts(facts, key === null ? null : K.resolveChar(key)), // null : personnage pas encore enregistré, jamais un autre
  zoneName: ({ mapID }) => K.mapZone(mapID).name,
  mapZones: () => MAP.mapZones(),
  mapWorld: () => MAP.mapWorld(),
  mapImage: ({ id }) => MAP.mapImage(id),
  // cartes de donjon (plans de Dungeon Journal, téléchargés par packs.js)
  dungeonMaps: () => DMAP.dungeonMaps(),
  dungeonMap: ({ key }) => DMAP.dungeonMap(key),
  dungeonMapImage: ({ key, floor }) => DMAP.dungeonMapImage(key, floor),
  dungeonMinimap: ({ inst }) => DMM.dungeonMinimap(inst),
  caves: () => CAVES.caves(),
  // suiveur de quêtes (guides RestedXP corrigés, état réel du perso, itinéraire qui suit les routes)
  guideList: (p) => GUIDES.guideList(p || {}),
  guideSuggest: (p) => GUIDES.guideSuggest(p),
  profPlan: (p) => GUIDES.profPlan(p),
  guideProfStart: guideDo(GUIDES.guideProfStart),
  guideStart: guideDo(GUIDES.guideStart),
  guideSkip: guideDo(GUIDES.guideSkip),
  guideBack: guideDo(GUIDES.guideBack),
  guideSettings: (p) => { const r = GUIDES.guideSettings(p); if (p.settings) planSoon(p); return r; },
  guideState: async (p) => { const r = await GUIDES.guideState(p); if (!r.none) planCheck({ key: p.key }); return { ...r, plan: planInfo(p.key) }; },
  // envoi immédiat au jeu : sans les chemins d'abord (tout de suite), puis avec (quelques secondes la première fois)
  guidePlan: async (p) => { clearTimeout(planTimers.get(p.key)); planTimers.delete(p.key); const r = await planWrite({ key: p.key, routes: false }); if (r.ok) planSoon({ key: p.key }, 50); return r; },
  guideJournal: async (p) => (await import("./sessionlog.js")).logShown(p), // journal local des parties du joueur (tests/rejouer-sessions.mjs)
  // pseudos à masquer dans un rapport : contacts, expéditeurs, guildes et personnages de tout le compte. entiers : jamais coupés en prénoms.
  bugNoms: () => {
    const { P } = K.dbs(), c = P.prepare("SELECT key, name, realm, data FROM character").all().map((r) => { let d = {}; try { d = JSON.parse(r.data) || {}; } catch { /* relevé illisible */ } return { ...r, d }; });
    const noms = new Set([...P.prepare("SELECT contact n FROM whisper UNION SELECT sender FROM whisper UNION SELECT character FROM whisper UNION SELECT vieux FROM renomme UNION SELECT key FROM retire").all().map((r) => r.n),
      ...c.flatMap((x) => [x.key, x.name, ...(Array.isArray(x.d.mail) ? x.d.mail : []).map((m) => m?.sender)])]);
    for (const n of ["", null, undefined, "moi", AMI_BNET]) noms.delete(n);
    return { noms: [...noms], entiers: [...new Set(c.flatMap((x) => [x.realm, x.d.serveur, x.d.guild?.name]).filter(Boolean))] };
  },
  bugContext: async (p) => { const m = await import("./bugcontext.js"); return { ...m.bugContext(p), bigiui: m.bigiuiErreurs() }; }, // joint à « Signaler un bug »
  guideMark: guideDo(GUIDES.guideMark),
  guideReset: guideDo(GUIDES.guideReset),
  guideSave: (p) => GUIDES.guideSave(p), // nouvel essai après un disque plein
  caveImage: ({ id }) => CAVES.caveImage(id),
  // trajet à pied entre deux points (blocs du continent) : surface jusqu'à l'entrée d'une grotte, par exemple
  walkPath: ({ cont, from, to, horde = null }) => walkPath(cont, from, to, { horde }),
  caveFiles: () => CAVES.caveFiles(),
  cavesPrebuild: () => CAVES.cavesPrebuild(),
  dungeonMapForInstance: ({ map }) => { const d = DM.dungeonForInstance(map); return d ? DMAP.dungeonMapFor(d.name_en || d.name) : null; },
  mapMarkers: ({ id, key }) => MAP.mapMarkers(id, K.resolveChar(key)),
  mapPois: ({ id, key }) => POI.mapPois(id, K.resolveChar(key)),
  mapSearch: ({ q, key }) => POI.mapSearch(q, K.resolveChar(key)),
  mapCats: () => POI.CATS,
  updatesStatus: () => ({ ...UP.updatesState(), now: UP.sourcesSignature() }),
  updatesCheck: () => runUpdates(),
  bisStatus: () => bisStatus(),
  accessOverview: () => AC.accessOverview(),
  accessDetail: ({ key, id }) => AC.accessDetail(K.resolveChar(key), id),
  dungeonList: () => DG.dungeonList().map(({ zones, ...d }) => d),
  dungeonQuests: ({ key, donjon }) => DG.dungeonQuests(K.resolveChar(key), donjon),
  soundCatalog: () => JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "data", "sounds.json"), "utf8")),
  findNearest: ({ key, quoi, zone }) => POI.findNearest(K.resolveChar(key), quoi, zone),
  questMap: ({ id }) => MAP.questMap(id),
  skillPlan: ({ key, prof, to }) => PRO.skillPlan(K.resolveChar(key), prof, to),
  mapPlan: ({ key, req }) => { const k = K.resolveChar(key); const p = TR.mapPlan(k, req || {}); try { if (p.route) p.detours = DET.detoursFor(k, p); } catch { /* détours facultatifs */ } return p; },
  brief: ({ key }) => K.brief(key),
  notes: () => K.notes(null),
  addNote: ({ text, kind, perso }) => K.addNote({ text, kind, perso, source: "joueur" }),
  removeNote: ({ id }) => K.removeNote(id),
  itemQuality: ({ ids }) => Object.fromEntries((ids || []).map((id) => [id,
    K.dbs().G.prepare("SELECT quality FROM item WHERE id = ?").get(id)?.quality ?? null])),
};

// ---------------------------------------------------------------- addons
let checking = null, reverifier = false;
// apres : un addon vient de changer. Une vérification déjà partie a lu l'ancienne liste : une autre suit.
function runAddonCheck(apres = false) {
  if (apres && checking) reverifier = true;
  if (PAUSE.differe("vérification des addons", runAddonCheck)) return Promise.resolve(A.lastCheck());
  if (!checking) {
    checking = PAUSE.suit("vérification des addons", A.checkUpdates({ stop: () => PAUSE.active, onProgress: (i, n, title) => send({ event: "addons-progress", data: { i, n, title } }) })
      .then((r) => { send({ event: "addons", data: r }); return r; })
      .catch((e) => { send({ event: "addons", data: A.lastCheck() || { checkedAt: null, addons: [], updates: 0 } }); return { error: String(e.message || e) }; })
      .finally(() => { checking = null; if (reverifier) { reverifier = false; runAddonCheck(); } }));
  }
  return checking;
}
// une opération sur les addons à la fois : le registre et les dossiers du jeu sont partagés
let addonChain = Promise.resolve();
const addonJob = (fn) => (p) => { PAUSE.refuse(); return PAUSE.suit("addons", addonChain = addonChain.catch(() => {}).then(() => fn(p || {}))); };
const stop = () => PAUSE.active; // « tout mettre à jour » s'arrête entre deux addons, jamais pendant
Object.assign(METHODS, {
  addonsInstalled: () => A.installed(),
  addonBackups: () => A.listBackups(),
  addonRestore: addonJob(({ path: p }) => { const r = A.restoreBackup(p); runAddonCheck(true); return r; }),
  addonBackupsClean: ({ dry }) => (dry ? A.cleanBackups({ dry }) : addonJob(() => A.cleanBackups({ dry }))()),
  addonsLast: () => A.lastCheck(),
  addonsCheck: () => runAddonCheck(),
  addonsTop: () => A.top(),
  addonTopDetails: ({ slug }) => A.topDetails(slug),
  addonInstall: addonJob(async ({ ref, fileId }) => { const r = await A.install(ref, fileId ? { fileId } : undefined); runAddonCheck(true); return r; }),
  addonUpdate: addonJob(async ({ key }) => { const r = await A.update(key); runAddonCheck(true); return r; }),
  addonUpdateAll: addonJob(async () => { const r = await A.updateAll({ stop }); if (checking) reverifier = true; send({ event: "addons", data: A.lastCheck() }); return r; }),
  // Cycle lancé par l'app au démarrage puis toutes les 6 h : vérifie, et met à jour si l'option est cochée
  addonsCycle: async ({ auto, reessai } = {}) => {
    // nouvel essai d'une mise à jour reportée : rien à redemander aux sites tant que le jeu est ouvert
    if (auto && reessai && await jeuOuvert(WOW_DIR).catch(() => true)) return { check: A.lastCheck(), updated: [], reporte: true };
    const check = await runAddonCheck();
    if (!auto || !check.updates) return { check, updated: [] };
    // Jeu ouvert : un addon remplacé sous lui peut se charger à moitié au prochain /reload. Reporté, l'app redemande plus tard.
    if (A.aPoser(check) && await jeuOuvert(WOW_DIR).catch(() => true)) return { check, updated: [], reporte: true };
    const r = await addonJob(() => A.updateAll({ check, auto: true, stop }))();
    const after = A.lastCheck();
    send({ event: "addons", data: after });
    send({ event: "addons-auto", data: r });
    return { check: after, updated: r.updated };
  },
  addonUninstall: addonJob(({ key }) => { const r = A.uninstall(key); runAddonCheck(true); return r; }),
});

const rl = readline.createInterface({ input: process.stdin });
rl.on("close", () => process.exit(0)); // l'app s'est fermée (ou a planté) : pas de service orphelin qui garde la base ouverte
rl.on("line", async (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  if (msg.method === "pause") return send({ id: msg.id, result: await PAUSE.pause(msg.params?.delai) });
  if (msg.method === "reprise") return send({ id: msg.id, result: PAUSE.reprise() });
  const fn = METHODS[msg.method];
  if (!fn) return send({ id: msg.id, error: "Méthode inconnue : " + msg.method });
  try {
    if (msg.method !== "ping") PAUSE.refuse();
    const r = fn(msg.params || {});
    // travaux déjà suivis pièce par pièce : attendre toute la demande bloquerait la pause (notes de hotfix : plusieurs minutes)
    if (r instanceof Promise && !["updatesCheck", "gameCheck", "addonsCycle", "cavesPrebuild"].includes(msg.method)) PAUSE.suit("demande en cours", r);
    send({ id: msg.id, result: await r });
  } catch (e) {
    process.stderr.write(`${msg.method} : ${String(e.stack || e.message || e).split("\n").slice(0, 4).join(" | ")}\n`); // journal de l'app : quelle méthode a échoué
    send({ id: msg.id, error: String(e.message || e) });
  }
});

try { runIngest(); } catch (e) { send({ event: "error", data: String(e.message || e) }); }
send({ event: "ready" });

// ---- mises à jour : notes de hotfix (fil officiel) puis données du jeu ; 90 s après le démarrage, puis toutes les 6 h
let gameRun = null, hotRun = null; // une seule passe de chaque à la fois
// listes BiS Wowhead relevées dans Chrome par Claude (data/bis-raw) : aucune collecte automatique, rien ne passe par ChatGPT
function bisStatus() {
  // listes livrées avec BigiTools + copies locales plus récentes, comptées une fois par spé
  const specs = new Set(); let newest = 0;
  for (const dir of [path.join(ROOT, "engine", "data", "bis"), path.join(DATA_DIR, "bis-raw")]) {
    try { for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) { specs.add(f); const j = path.join(dir, f); newest = Math.max(newest, Date.parse(/"relevé":"(\d{4}-\d\d-\d\d)"/.exec(fs.readFileSync(j, "utf8").slice(0, 300))?.[1]) || fs.statSync(j).mtimeMs); } } catch {}
  }
  return { specs: specs.size, newest: newest ? new Date(newest).toISOString() : null };
}
// reconstruction de la base du jeu : état suivi pour l'app (barre d'état, panneau « État de BigiTools »)
let gameJob = { state: "idle" };
const jobSet = (j) => { gameJob = { ...j, at: Date.now() }; send({ event: "gamedata-progress", data: gameJob }); };
const upLog = (m) => process.stderr.write(m + "\n");
// données du jeu ; force pendant une simple vérification : la construction demandée suit
function runGame(force = false) {
  if (gameRun) return force && !gameRun.force ? gameRun.then((o) => (o.gameData?.changed ? o : runGame(true))) : gameRun;
  if (PAUSE.differe("base du jeu", () => runGame(force))) return Promise.resolve({});
  const log = upLog;
  const run = PAUSE.suit("base du jeu", (async () => {
    const out = {};
    try {
      let got = 0;
      out.gameData = await UP.checkGameData({ log, force, progress: (p) => {
        if (p.stage === "download") jobSet({ state: "download", i: ++got, n: SOURCE_COUNT });
        else if (gameJob.state !== "build") jobSet({ state: "build" });
      } });
      if (out.gameData.changed) jobSet({ state: "done", changed: true, installed: out.gameData.installed, incomplet: out.gameData.incomplet || null });
      else if (gameJob.state !== "idle") jobSet({ state: "idle" });
      if (out.gameData.changed) {
        send({ event: "gamedata", data: out.gameData });
        // nouvelle base installée : on repart à neuf (l'app relance le service), pour vider les caches
        // jamais pendant une mise à jour d'addons ni pendant un remplacement du dossier AddOns : la fin est attendue
        if (out.gameData.installed) setTimeout(function fin() { if (PAUSE.libre) process.exit(0); setTimeout(fin, 250); }, 1500);
      }
    } catch (e) { out.gameDataError = String(e.message || e); jobSet({ state: "error", error: out.gameDataError }); }
    return out;
  })().finally(() => { gameRun = null; }));
  gameRun = run;
  gameRun.force = force;
  return run;
}
function runHotfixes() { // peut durer plusieurs minutes (Claude) : jamais attendu par la base du jeu, ni par une pause (n'écrit pas dans le jeu)
  if (PAUSE.active) return Promise.resolve({});
  return (hotRun ||= UP.checkHotfixes({ log: upLog })
    .then((r) => { if (r.fresh?.length) send({ event: "patch", data: r }); return { hotfixes: r }; })
    .catch((e) => ({ hotfixesError: String(e.message || e) }))
    .finally(() => { hotRun = null; }));
}
async function runUpdates() {
  const g = await runGame();
  if (!g.gameData?.absent && !(g.gameData?.changed && g.gameData.installed)) PAUSE.active || PAUSE.suit("plans de donjon", refreshPack("journal", { log: upLog })).then((r) => r.changed && send({ event: "dungeonmaps" }));
  return g.gameData?.changed && g.gameData.installed ? g : { ...g, ...await runHotfixes() }; // base installée : le service redémarre, les hotfixes suivront
}
setTimeout(() => runUpdates(), 15 * 1000); // tôt : une base à mettre à jour (nouvelle version) se voit dès le lancement
setInterval(() => runUpdates(), 6 * 3600 * 1000);
// La vérification des addons est lancée par l'app (méthode addonsCycle) : au démarrage puis toutes les 6 h
