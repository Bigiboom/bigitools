// Parcours de l'interface : changement de personnage, guides, questions du jeu, fermeture en cours de réponse.
import { test, after } from "node:test"; import assert from "node:assert/strict"; import { ecran, dors } from "./fixtures/faux-ecran.mjs";
const A = "Royaume-Alpha", B = "Royaume-Beta", perso = (k) => ({ key: k, name: k.split("-")[1], realm: "Royaume", class: "Mage", level: k === A ? 20 : 12, updated: "2026-12-24T00:00:00Z" });
let chaineLibre = null, saute = false, envoi = () => ({ ok: true }), attendQuete = null; const envois = [], garde = [];
const quetes = (k) => { const fait = k === A && !saute; const c = { id: 1, name: "Q1", level: 18, status: fait ? "faite" : "à prendre", start: null, end: { uimap: 51, x: 2, y: 2, name: "PNJ", type: "npc", id: 9 } };
  return { dungeon: "Mines", entrance: { uimap: 51, x: 1, y: 1, zone: "Z" }, summary: { done: fait ? 2 : 0, total: 2 }, quests: [{ id: 1, name: "Q1", level: 18, status: c.status, todo: 1, chain: [c] }] }; };
const moteur = async (m, a) => {
  switch (m) {
    case "characters": return [perso(A), perso(B)];
    case "character": return perso(a.key);
    case "rawCharacter": return { name: perso(a.key).name, realm: "Royaume", race: "Orc", class: "Mage", classFile: "MAGE", level: perso(a.key).level, xp: { cur: 1, max: 2 }, money: 1, position: { mapID: 50, x: 10, y: 10 } };
    case "status": return { files: [], markets: [] };
    case "dungeonList": return [{ name: "Mines", levels: [15, 20], quests: 2 }];
    case "dungeonQuests": if (attendQuete) await attendQuete; return quetes(a.key);
    case "mapZones": return [{ id: 50, name: "Île", type: 3, cont: 2991, rect: [1, 1, 2, 2] }, { id: 51, name: "Durotar", type: 3, cont: 1, rect: [10, 10, 12, 12] }, { id: 52, name: "Voisine", type: 3, cont: 1, rect: [12, 10, 14, 12] }];
    case "mapWorld": return { period: 100, height: 60, conts: { 1: { ox: 0, oy: 0, k: 1 } } };
    case "mapMarkers": return { pins: [{ kind: "available", x: 5, y: 5, name: "PNJ", quests: [] }], objectives: [], log: [], available: [] };
    case "mapImage": return "data:x";
    case "guideState": return a.key === A ? { guide: "Guide d'Alpha", guideId: "g1", step: 3, total: 9, doneCount: 2, lines: [{ text: "x" }], also: [], notes: [], src: "rxp" } : { none: true, text: "Aucun guide" };
    case "inventoryView": return { rows: [], totals: { ah: 0, vendor: 0, sell: 0, sellVendor: 0 }, space: { bags: { size: 0, used: 0, free: 0 }, bank: null }, recorded: {} };
    case "guideSuggest": return { best: null, list: [] };
    case "caves": case "mapCats": case "guideList": case "dungeonMaps": case "sessions": return [];
    default: return null;
  }
};
const E = await ecran({
  ls: { "bt.guide": JSON.stringify({ dungeon: "Mines", quest: 1, name: "Q1", key: "Royaume-Autre", local: {}, last: null }) }, moteur,
  conv: { load: async () => ({ current: "c1", list: [{ id: "c1", title: "Avant", updated: 1, messages: [{ role: "user", text: "?", t: 1 }, { role: "bot", text: "Début", tools: [], t: 1, streaming: true }] }] }), save: async (c) => { garde.push(JSON.parse(JSON.stringify(c))); return true; } },
  chat: { send: async (p) => { envois.push(p.question); return envoi(); }, stop: async () => 0 },
});
const choisit = async (k) => { E.joue(`state.key=${JSON.stringify(k)}`); await E.joue("loadChar()"); await dors(150); }, detail = () => E.el("#ddetail").innerHTML;
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 200); assert.deepEqual(E.erreurs, []); });

test("lancement : guide de donjon gardé, guide pas à pas pas allumé, réponse coupée par la fermeture signalée", () => {
  assert.equal(JSON.parse(E.store.get("bt.guideDonjon")).dungeon, "Mines"); assert.equal(E.store.has("bt.guide"), false); assert.equal(E.joue("GUIDE.on"), false);
  const m = E.joue("conv.list[0].messages[1]"); assert.equal(m.streaming, false); assert.match(m.error, /interrompue/);
  E.store.delete("bt.guideDonjon");
});
test("quêtes de donjon : relues pour le personnage affiché, réponse tardive ignorée", async () => {
  await choisit(A); E.joue(`show("quests")`); E.joue(`setQMode("dungeons")`); await dors(50); await E.joue(`selectDungeon("Mines")`); assert.match(detail(), /2\/2 faites/);
  await choisit(B); assert.match(detail(), /0\/2 faites/);
  let lache; attendQuete = new Promise((r) => (lache = r)); const p = E.joue(`selectDungeon("Mines")`); attendQuete = null; await choisit(A); lache(); await p; await dors(50); assert.match(detail(), /2\/2 faites/);
});
test("guide pas à pas : marche ou arrêt propre à chaque personnage", async () => {
  await choisit(A); E.joue(`show("guide")`); E.joue(`GUIDE.on=true;guidePage("run")`); await dors(100); assert.equal(E.joue("GUIDE.data.guide"), "Guide d'Alpha");
  await choisit(B); assert.equal(E.joue("GUIDE.on"), false); assert.notEqual(E.joue("GUIDE.data?.guide"), "Guide d'Alpha");
  await choisit(A); assert.equal(E.joue("GUIDE.on"), true); assert.equal(E.joue("GUIDE.data.guide"), "Guide d'Alpha");
  const n = E.el("#gd-encours"); n.innerHTML = ""; await E.joue("qgToggle(false)"); await dors(50); assert.match(n.innerHTML, /Guide d&#39;Alpha|Guide d'Alpha/); assert.equal(n.hidden, false);
  n.innerHTML = ""; n.hidden = true; await choisit(B); assert.equal(n.innerHTML, ""); assert.equal(n.hidden, true);
});
test("guide de donjon : le direct d'un personnage n'avance pas celui d'un autre", async () => {
  saute = true; await choisit(A); await E.joue(`selectDungeon("Mines")`); await E.joue("guideStart(1)"); const avant = E.store.get("bt.guideDonjon"); assert.equal(JSON.parse(avant).key, A);
  await choisit(B); E.colles.length = 0; E.joue(`LIVE.enabled=true;LIVE.at=Date.now();LIVE.state={mapID:51,x:1,y:1,level:12,classFile:"MAGE",quest:1,questDone:1}`); assert.ok(E.joue("livePos()"));
  await dors(2300); assert.equal(E.store.get("bt.guideDonjon"), avant); assert.deepEqual(E.colles, []); E.joue("LIVE.state=null"); saute = false;
});
test("carte dessinée : ses repères reviennent après un /reload", async () => {
  E.joue(`show("map")`); await dors(100); E.joue("flyToZone(zoneById(50))"); await dors(100); assert.equal(E.joue("MAPV.drawnZone"), 50);
  await E.joue("loadChar({live:true,views:RELOAD_VIEWS})"); await dors(200); E.joue("renderMapSide()"); assert.doesNotMatch(E.el("#map-side").innerHTML, /Chargement/);
});
test("carte : panneau de la zone choisie, suivi arrêté par un choix du joueur, point le plus proche toutes zones confondues", async () => {
  await choisit(A); E.joue(`show("map")`); await dors(150); E.joue(`globalThis.__p = []; globalThis.__rms = renderMapSide; renderMapSide = () => { __p.push(MAPV.zone); __rms(); }`);
  E.joue("flyToZone(zoneById(51), true)"); await dors(50); E.joue("__p.length = 0; flyToZone(zoneById(52), true)"); assert.equal(E.joue("__p.at(-1)"), 52);
  E.joue("setMapFollow(true)"); E.el("#map-zone").value = "52"; E.el("#map-zone").joue("change"); await dors(50);
  assert.equal(E.joue("MAPV.follow"), false); assert.equal(E.joue("MAPV.zone"), 52);
  E.joue(`setMapFollow(true); MAPV.search = { q: "x", results: [{ type: "npc", id: 1, name: "X", zones: [{ uimap: 52, name: "Voisine", pts: [[50, 50]] }] }], sel: null }; searchPick(0)`); assert.equal(E.joue("MAPV.follow"), false);
  // au bord est de Durotar : le point de la zone voisine est plus près que celui de Durotar
  E.joue(`renderMapSide = __rms; MAPV.search = null; LIVE.state = null; globalThis.__pos = state.raw.position; state.raw.position = { mapID: 51, x: 99, y: 50 }`);
  const r = E.joue(`(() => { const r = searchNearest({ zones: [{ uimap: 51, pts: [[1, 50]] }, { uimap: 52, pts: [[90, 50], [3, 50]] }] }); return r.zr.uimap + ":" + r.x; })()`); E.joue("state.raw.position = __pos"); assert.equal(r, "52:3");
});
test("courrier, donjon, objectif, conversations : délai du jour, direct sans position, aucun métier vide, limite à part pour le jeu", async () => {
  await choisit(A); E.joue(`state.raw.mail = [{ subject: "Colis", sender: "Zoe", daysLeft: 12, items: [] }]; state.raw.ts = { mail: Math.floor(Date.now() / 1000) - 10 * 86400 }; invTab = "mail"`); await E.joue("renderInventory()");
  assert.match(E.el("#inv-body").innerHTML, /class="warn">expire (dans 1 j|dans 2 j)/);
  E.joue("goalPicker()"); assert.doesNotMatch(E.el("#goal-box").innerHTML, /gp-prof/);
  E.joue(`LIVE.enabled = true; LIVE.at = Date.now(); LIVE.state = { mapID: 51, x: null, y: null, level: 20, classFile: "MAGE", hp: 40 }`); assert.equal(E.joue("livePos()"), null); assert.equal(E.joue("liveState()?.hp"), 40); E.joue("LIVE.state = null");
  const avant = E.joue("conv.list.length"); E.joue(`conv.list = [...Array.from({ length: 70 }, (_, i) => ({ id: "j" + i, title: "En jeu", jeu: true, messages: [] })), ...conv.list]; saveConv()`);
  assert.equal(garde.at(-1).list.filter((c) => c.jeu).length, 40); assert.ok(garde.at(-1).list.some((c) => c.id === "c1")); E.joue(`conv.list = conv.list.filter((c) => !/^j\\d/.test(c.id))`); assert.equal(E.joue("conv.list.length"), avant);
});
test("question du jeu en échec : le jeu est prévenu, la file continue, la réponse suivante n'est pas pour lui", async () => {
  E.joue(`show("chat")`); envoi = () => ({ error: "Claude Code introuvable" }); envois.length = E.colles.length = 0;
  for (const t of ["première", "deuxième"]) E.joue(`screenQueue.push({kind:"question",text:"${t}",at:Date.now()});nextScreen()`);
  await dors(1200); assert.equal(envois.length, 2); assert.equal(E.joue("screenQueue.length"), 0); assert.match(E.colles.at(-1), /^\/bt dit Pas de réponse/); assert.equal(E.joue("IA"), null);
  envoi = () => ({ ok: true }); E.colles.length = garde.length = 0; await E.joue(`sendPrompt("Question privée","main")`);
  assert.ok(garde.at(-1).list.some((c) => c.messages.some((m) => m.text === "Question privée"))); // gardée dès l'envoi
  E.joue(`screenQueue.push({kind:"question",text:"pendant",at:Date.now()});nextScreen()`);
  E.dit("chat.onDelta", { text: "Réponse privée" }); E.dit("chat.onDone", { result: "", durationMs: 10 }); assert.deepEqual(E.colles, []);
  E.dit("chat.onExit", { code: 0 }); await dors(500); assert.equal(envois.at(-1) !== "Question privée", true); assert.equal(E.colles[0], "/bt attente");
  E.dit("chat.onDelta", { text: "Réponse du jeu" }); E.dit("chat.onDone", { result: "", durationMs: 10 }); assert.equal(E.colles.at(-1), "/bt dit Réponse du jeu"); E.dit("chat.onExit", { code: 0 });
});
// toast, son et copie observés le temps de fn
const observe = async (copie, fn) => { E.joue(`globalThis.__vus = []; globalThis.__sons = 0; globalThis.__garde = [toast, playSound, clipGame]; toast = (h) => { __vus.push(String(h)); }; playSound = () => { __sons++; }; clipGame = async () => ${copie}`); try { await fn(); await dors(50); return { vus: E.joue("__vus.join(' | ')"), sons: E.joue("__sons") }; } finally { E.joue("[toast, playSound, clipGame] = __garde"); } };
test("copie du GPS refusée : dite, sans son de réussite", async () => {
  const cible = `{uimap:51,x:1,y:2,name:"Forge"}`, non = await observe(false, () => E.joue(`gameSend(${cible})`)), oui = await observe(true, () => E.joue(`gameSend(${cible})`));
  assert.match(non.vus, /GPS non copié/); assert.equal(non.sons, 0); assert.match(oui.vus, /GPS copié pour le jeu/); assert.equal(oui.sons, 1);
});
test("guide de donjon : suivre une autre quête ne rend pas la première, le signal du jeu oui", async () => {
  saute = true; await choisit(A); await E.joue(`selectDungeon("Mines")`); await E.joue("guideStart(1)"); const local = () => JSON.parse(E.store.get("bt.guideDonjon")).local[1];
  const suit = (q, fini) => E.joue(`LIVE.enabled=true;LIVE.at=Date.now();LIVE.state={mapID:51,x:1,y:1,level:20,classFile:"MAGE",quest:${q},questDone:${fini}}`);
  suit(1, 1); await dors(2300); suit(77, 0); await dors(2300); assert.notEqual(local(), "faite");
  suit(77, 0); E.joue("LIVE.inv.rendues.add(1)"); await dors(2300); assert.equal(local(), "faite"); E.joue("LIVE.state=null;LIVE.inv.rendues.clear()"); saute = false;
});
test("flèche en jeu : passée au guide suivant, elle n'est pas dite suivre celui affiché", () => {
  E.joue(`LIVE.state={};LIVE.at=LIVE.since=Date.now();LIVE.who=state.key;PLAN_SEEN.delete(state.key)`); const dit = (charge) => E.joue(`LIVE.pages={8:{who:1,plan:liveHash("${charge}"),at:Date.now()}};planArrowHTML({guideId:"g1",plan:{ids:["g1","g2"]}})`);
  assert.match(dit("g1"), /suit ce guide/); const autre = dit("g2"); assert.doesNotMatch(autre, /✓|reload/); assert.match(autre, /autre guide/); assert.match(dit("g9"), /reload/);
  E.joue("LIVE.state=null;LIVE.pages={};LIVE.who=undefined");
});
test("échec d'écriture d'un fichier de l'addon : dit une seule fois ; base du jeu en retard : version réelle affichée", async () => {
  const r = await observe(true, () => { for (let i = 0; i < 2; i++) E.dit("G.onService", { event: "ecriture", data: { quoi: "infobulle d'objet", plein: true, code: "ENOSPC" } }); E.dit("G.onService", { event: "gamedata", data: { changed: true, installed: true, client: "1.60.1", sig: { client: "1.60.2" }, retard: { de: "1.60.1", vers: "1.60.2" } } }); });
  assert.equal(r.vus.match(/Disque plein/g)?.length, 1); assert.match(r.vus, /client 1\.60\.1/); assert.match(r.vus, /1\.60\.2 non téléchargées/);
  E.joue(`state.status={...state.status,game:{client:"1.60.1",installed:true,retard:{de:"1.60.1",vers:"1.60.2"}}}`); assert.match(E.joue("JSON.stringify(verRows())"), /1\.60\.2 non téléchargées/);
});
test("premier lancement : une étape finie ne rend pas cliquable celle qui travaille encore", async () => {
  E.joue(`globalThis.__av = [G.setup, G.bigiui]; globalThis.__n = 0; globalThis.__lache = null;
    Object.assign(G, { setup: { status: async () => ({ wowOk: true, wowDir: "/jeu", addon: {}, assetsMissing: 39, gameDb: true }), assets: () => { __n++; return new Promise((r) => (__lache = r)); }, buildDb: async () => ({ ok: true }) }, bigiui: { etat: async () => null } })`);
  const html = () => E.el("#setup-steps").innerHTML, image = () => /<button[^>]*data-setup="assets"[^>]*>[^<]*/.exec(html())?.[0];
  const p = E.joue(`setupRun("assets")`); await E.joue(`setupRun("db")`);
  assert.match(image(), /disabled/); assert.match(image(), /En cours/);
  const q = E.joue(`setupRun("assets")`); assert.equal(E.joue("__n"), 1);
  E.joue("__lache({ ok: true })"); await p; await q; assert.match(image(), /Extraire/); assert.doesNotMatch(image(), /disabled/);
  E.joue("G.setup = __av[0]; G.bigiui = __av[1]");
});
