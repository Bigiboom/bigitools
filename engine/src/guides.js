// Suiveur de guides (v2) : TOUS les guides RestedXP (CC BY-NC-SA, data/guides/rxp) et Polestar (GPL-3, data/guides/polestar),
// suivis avec l'état RÉEL du perso.
//  - ce qui est déjà fait est sauté (quête prise / rendue, objectif rempli, niveau, argent, objets, métier, réputation, vol connu…) ;
//  - les conditions des guides sont lues comme dans l'addon RestedXP (GuideLoader.lua : « / » = OU entre alternatives, espace = ET) ;
//  - ce que le jeu ne dit pas (vendeur, maître de classe) compte comme fait quand le joueur y est passé puis reparti ;
//  - décisions selon les sacs et l'argent (vendre seulement si besoin, prendre la quête avant de tuer, un seul aller-retour) ;
//  - textes en français d'après la base du jeu, avec le « pourquoi » ;
//  - itinéraire à pied qui suit les routes (pathing.js) ; enchaînement automatique sur le guide suivant ;
//  - guide en cours mémorisé PAR PERSO, et « où j'en suis » déduit du journal et des quêtes déjà rendues.
import fs from "node:fs";
import path from "node:path";
import { currentProfessions, dbs, knownTaxi, npcIdByEn, npcIdByName } from "./knowledge.js";
import { fixGuide } from "./guidefix.js";
import { DATA_DIR, WOW_DIR } from "./paths.js";
import { ancienneCle, cleFichier, saveFile } from "./files.js";
import { hasPaths, walkPath, worldToBlock } from "./pathing.js";
import { itemPrice, marketOf } from "./prices.js";
import { recipesData } from "./professions.js";
import { route as travelRoute, toZone } from "./travel.js";
import { tooltip } from "./wowhead.js";
import { FR_OBJ } from "./pois.js";
import { taxiId } from "./taxi.js";

const BASE = new URL("../data/guides/", import.meta.url);
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const folderOf = (id) => (id.startsWith("ps-") ? "polestar" : id.startsWith("bt-") ? "bt" : "rxp");

// ---------------------------------------------------------------- catalogue
// catégories : pex (montée en niveau), metier, classe, reputation, donjon (quêtes de donjon), aoe (mage AoE), collection, exploration, evenement, divers
const PS_CAT = { Leveling: "pex", Professions: "metier", Class: "classe", Reputation: "reputation", Collectibles: "collection", Exploration: "exploration", Events: "evenement", Miscellaneous: "divers", Legacy: "divers" };
let INDEX = null;
export function catalog() {
  if (INDEX) return INDEX;
  const read = (f) => { try { return JSON.parse(fs.readFileSync(new URL(f, BASE), "utf8")); } catch { return []; } };
  const rxp = read("rxp/index.json").map((g) => {
    const grp = g.group.map((x) => x.v).join(" | ");
    const cat = /Dungeon Quests/.test(grp) ? "donjon" : /AoE|Mage/.test(grp) ? "aoe" : "pex";
    return { ...g, src: "rxp", title: g.name, category: cat, withDungeons: /Dungeon Guide/.test(grp), minLevel: g.range?.[0] ?? null, maxLevel: g.range?.[1] ?? null };
  });
  const ps = read("polestar/index.json").map((g) => ({ ...g, src: "polestar", category: PS_CAT[g.category] || "divers", psCategory: g.category, next: g.nextChoices?.length ? [{ ids: [...new Set([g.next, ...g.nextChoices].filter(Boolean))], cond: null }] : g.next ? [{ ids: [g.next], cond: null }] : [] })); // guides neutres : la suite de la faction du joueur parmi les choix
  // guides à nous (farm AoE : knowledge/farm-aoe.md)
  const bt = read("bt/index.json").map((g) => ({ ...g, src: "bigitools", title: g.name, minLevel: g.range?.[0] ?? null, maxLevel: g.range?.[1] ?? null }));
  INDEX = [...rxp, ...ps, ...bt];
  // rythme estimé (outil guides-stats.mjs) : XP des quêtes, durée, XP/heure
  const stats = (() => { try { return JSON.parse(fs.readFileSync(new URL("stats.json", BASE), "utf8")); } catch { return {}; } })();
  for (const g of INDEX) g.stats = stats[g.id] || null;
  return INDEX;
}
const GUIDES = new Map();
function guide(id) {
  if (typeof id !== "string" || !/^[\w-]+$/.test(id)) throw new Error("Guide inconnu"); // nom simple : pas de chemin vers un autre fichier
  if (!GUIDES.has(id)) {
    if (GUIDES.size > 40) GUIDES.delete(GUIDES.keys().next().value); // garde les derniers ouverts
    // corrigé contre la base du jeu au chargement (guidefix.js) : bons PNJ, quêtes préalables dans l'ordre ; l'original ne change pas
    const raw = JSON.parse(fs.readFileSync(new URL(`${folderOf(id)}/${id}.json`, BASE), "utf8"));
    let fixed = raw;
    try { fixed = fixGuide(raw); } catch { /* base du jeu absente : le guide tel quel */ }
    GUIDES.set(id, fixed);
  }
  return GUIDES.get(id);
}
const exists = (id) => !!id && catalog().some((g) => g.id === id);

// ---------------------------------------------------------------- conditions « << » (copie de applies() de RXPGuides/GuideLoader.lua)
// alternatives séparées par « / » ; dans une alternative, chaque jeton doit être vrai (ET) ; « !X » = pas X ; un nombre = niveau atteint ;
// (…) = sous-expression ; jetons de jeu : seul FOREVER est vrai ici (era, sod, tbc, wotlk… faux).
export function applies(text, me) {
  if (!text) return true;
  const parse = (t) => {
    t = t.replace(/(!?)\(\s*([^()]*?)\s*\)/g, (_, op, m) => (parse(m) !== (op === "!") ? me.CLASS : "NULL"));
    for (const alt of t.split("/")) {
      const toks = alt.match(/!?[\w]+/g);
      if (!toks) continue;
      let v = true;
      for (let e of toks) {
        const neg = e[0] === "!";
        if (neg) e = e.slice(1);
        const up = e.toUpperCase();
        const lvl = /^\d+$/.test(e) ? Number(e) : 0xfff;
        if (e === "Undead") e = "Scourge";
        const hit = up === me.CLASS || e === me.race || e === me.faction || me.level >= lvl || up === "FOREVER" || e === "frFR"
          || (up === "MALE" && me.sex === 2) || (up === "FEMALE" && me.sex === 3);
        v = !hit === neg;
        if (!v) break;
      }
      if (v) return true;
    }
    return false;
  };
  return parse(String(text));
}
// sort appris : ce rang, ou un rang supérieur du même sort (le grimoire ne garde pas toujours les rangs inférieurs ; les rangs d'un sort
// ont des identifiants croissants : Frappe héroïque 78, 284, 285, 1608…)
function knowsSpell(C, id) {
  id = Number(id);
  if (C.spells.has(id)) return true;
  const n = one("SELECT name FROM spell WHERE id = ?", id)?.name;
  return !!n && (C.spellMax.get(n) || 0) > id;
}
const condAll = (arr, me) => (arr || []).every((c) => applies(c, me));
// directive d'étape (« #completewith next << Warrior ») : valeur si sa condition vaut pour le joueur
const tag = (st, name, me) => (st.tags?.[name] || []).find((t) => applies(t.cond, me))?.v;

// ---------------------------------------------------------------- mémoire (par perso)
// quêtes vues dans le journal (disparues ensuite = rendues), étapes où le joueur est passé ; étapes faites + guide en cours : gardés sur le disque
const PROG = path.join(DATA_DIR, "guides-progress");
const SESSION = new Map();
const progNom = (key) => path.join(PROG, `${cleFichier(key)}.json`);
// Progression enregistrée sous l'ancien nom : reprise sous le nouveau nom. Plusieurs personnages partageaient ce fichier : chacun en reçoit une copie.
const repris = new Set();
function progFile(key) {
  const f = progNom(key), vieux = path.join(PROG, `${ancienneCle(key)}.json`);
  if (f === vieux || repris.has(key)) return f;
  repris.add(key);
  try {
    if (fs.existsSync(f) || !fs.existsSync(vieux)) return f;
    let autres = [];
    try { autres = dbs().P.prepare("SELECT key FROM character").all().map((r) => r.key).filter((k) => k !== key && ancienneCle(k) === ancienneCle(key) && !fs.existsSync(progNom(k))); } catch { /* base occupée : copie */ autres = [null]; }
    if (autres.length) fs.copyFileSync(vieux, f, fs.constants.COPYFILE_EXCL); else fs.renameSync(vieux, f);
  } catch { repris.delete(key); }
  return f;
}
// l'app et l'IA (serveur MCP, autre processus) partagent ce fichier : relu s'il a changé depuis notre dernière écriture ;
// à l'écriture, fusion avec la version du disque (ce que l'autre processus a ajouté est gardé), suppressions explicites, fichier
// remplacé d'un coup (écriture dans un fichier temporaire puis renommage : jamais un fichier à moitié écrit).
const mtime = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
// null : pas de fichier, ou fichier abîmé (copie gardée à côté). Lecture refusée (antivirus, sauvegarde) : quelques essais, puis erreur ;
// jamais « vide », sinon l'enregistrement suivant effacerait la progression.
function readProg(f) {
  let brut;
  for (let n = 0; ; n++) {
    try { brut = fs.readFileSync(f, "utf8"); break; } catch (e) { if (e.code === "ENOENT") return null; if (n >= 4) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); }
  }
  try { return JSON.parse(brut); } catch { try { fs.copyFileSync(f, `${f}.abime`); } catch { /* copie impossible */ } return null; }
}
const rendue = (key, id) => { try { return !!dbs().P.prepare("SELECT 1 FROM char_event WHERE char_key = ? AND kind = 'quest_turned_in' AND json_extract(data, '$.questID') = ? LIMIT 1").get(key, id); } catch { return false; } };
// quête abandonnée : ses étapes déjà validées sont à refaire, sauf si le guide la fait justement abandonner
function reprendQuete(s, id) {
  const sienne = (st) => st?.actions?.some((a) => a.t !== "abandon" && (a.id || a.quest) === id);
  for (const k of [...s.completed]) {
    const [g, i] = k.split(":");
    let G; try { G = guide(g); } catch { continue; } // guide retiré depuis
    if (!sienne(G?.steps?.[i]) || G.steps.some((st) => st.actions?.some((a) => a.t === "abandon" && a.id === id))) continue;
    s.completed.delete(k); s.removed.add(k);
  }
}
// personnage renommé : sa progression suit, sauf si le nouveau nom en a déjà une
export function suitRenommage(de, vers) { try { const a = progFile(de), b = progFile(vers); if (fs.existsSync(a) && !fs.existsSync(b)) fs.copyFileSync(a, b); } catch { /* progression gardée sous l'ancien nom */ } }
const sess = (key) => {
  const f = progFile(key), m = mtime(f);
  let s = SESSION.get(key);
  if (s?.nonEcrit) { if (Date.now() - s.nonEcrit > 5000) save(key, s); return s; } // pas encore sur le disque : la mémoire fait foi, nouvel essai
  if (!s || m > s.mtime) {
    let saved, illisible = null;
    try { saved = readProg(f) || {}; } catch (e) { if (s) return s; saved = {}; illisible = e.code || e.message; } // nouvel essai à l'appel suivant
    s = { seen: s?.seen || new Set(), visited: s?.visited || new Map(), completed: new Set(saved.completed || []), skipped: new Set(saved.skipped || []),
      behind: new Set(saved.behind || []),
      deferred: new Set(saved.deferred || []), // quêtes à prendre pas encore disponibles quand leur étape s'est validée : reproposées ensuite // étapes « laissées en route » (le joueur était déjà plus loin) : cachées tant que le joueur ne repasse pas devant
      goneAt: { ...saved.goneAt }, // quand la disparition a été vue
      gone: new Set(saved.gone || []), // quêtes terminées vues dans le journal puis disparues (rendues) depuis le dernier /reload
      wasDone: new Set([...(saved.wasDone || []), ...(s?.wasDone || [])]), // quêtes vues « terminées » dans le journal (une quête qui disparaît sans l'être a été abandonnée)
      removed: new Set(), // suppressions faites ici depuis la dernière écriture (revenir, recommencer)
      hist: saved.hist || [], // ordre dans lequel les étapes ont été validées (pour « revenir »)
      current: saved.current || null, hsAt: saved.hsAt || 0, settings: saved.settings || {}, mtime: m, illisible };
    if (!illisible) SESSION.set(key, s);
  }
  return s;
};
const save = (key, s) => {
  if (s.illisible) { s.erreur = s.illisible; return false; } // la vraie progression n'a pas pu être lue : ne rien écrire par-dessus
  try {
    fs.mkdirSync(PROG, { recursive: true });
    const f = progFile(key), disk = mtime(f) > s.mtime ? readProg(f) : null;
    if (disk) { // l'autre processus a écrit entre-temps : on garde ses ajouts (sauf ce qu'on vient de supprimer)
      for (const k of disk.completed || []) if (!s.removed.has(k)) s.completed.add(k);
      for (const k of disk.skipped || []) if (!s.removed.has(k)) s.skipped.add(k);
      for (const k of disk.gone || []) if (!s.removed.has(`q${k}`)) { s.gone.add(k); s.goneAt[k] ??= disk.goneAt?.[k]; }
      for (const k of disk.behind || []) if (!s.removed.has(k)) s.behind.add(k);
      for (const k of disk.deferred || []) s.deferred.add(k);
      for (const k of disk.wasDone || []) if (!s.removed.has(`q${k}`)) s.wasDone.add(k);
    }
    saveFile(f, JSON.stringify({ completed: [...s.completed], skipped: [...s.skipped], current: s.current, hsAt: s.hsAt, settings: s.settings, gone: [...s.gone].slice(-400), goneAt: s.goneAt, behind: [...s.behind].slice(-200), deferred: [...s.deferred].slice(-100), wasDone: [...s.wasDone].slice(-400), hist: s.hist.slice(-300) }));
    s.mtime = mtime(f); s.removed.clear(); s.nonEcrit = 0;
    return true;
  } catch (e) { s.nonEcrit = Date.now(); s.erreur = e.code === "ENOSPC" ? "disque plein" : e.code || e.message; return false; } // la session garde la progression, et réessaie
};
// réponse d'une action demandée par le joueur : un échec d'écriture est toujours dit
const rendu = (key, s, r = {}) => (save(key, s) ? { ok: true, ...r } : { ok: false, nonEcrit: true, erreur: `progression non enregistrée (${s.erreur}) : nouvel essai automatique, perdue si BigiTools est fermé avant` });
export const guideSave = ({ key }) => rendu(key, sess(key));
const complete = (key, s, k) => { if (s.completed.has(k)) return; s.completed.add(k); s.hist.push(k); save(key, s); };
// oublie une étape : faite, passée, et toutes ses visites (étape, objectifs « #n », heure d'arrivée « ^ », lieu choisi « =c »)
const forget = (s, k) => { s.completed.delete(k); s.skipped.delete(k); s.behind?.delete(k); s.removed.add(k); for (const v of [...s.visited.keys()]) if (v === k || v.startsWith(k + "@") || v.startsWith(k + "#") || v.startsWith(k + "^")) s.visited.delete(v); };
// retour en arrière décidé dans l'app : ce que l'addon avait validé avant (plan suivi en jeu) ne doit pas revenir au /reload suivant
const planReset = (s) => { s.settings.planResetAt = Math.floor(Date.now() / 1000); };
// étapes validées en jeu par l'addon (Steps.lua, champ guideRuns du perso : { <guide> = { done = { s12 = heure }, undone } }) : reprises ici
export function guideSyncGame({ key, runs }) {
  if (!runs || typeof runs !== "object" || Array.isArray(runs)) return { ok: true, added: 0 };
  const s = sess(key), since = s.settings.planResetAt || 0;
  let added = 0, removed = 0;
  for (const [id, run] of Object.entries(runs)) {
    if (!exists(id) || !run) continue;
    const list = (o) => Object.entries(o && typeof o === "object" ? o : {}).map(([k, t]) => [Number(String(k).slice(1)), Number(t) || 0]).filter(([i, t]) => Number.isInteger(i) && t > since).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [i, t] of list(run.undone)) { const k = `${id}:${i}`; if (t <= (s.settings.marks?.[k] || 0)) continue; if (s.completed.has(k) || s.skipped.has(k)) { forget(s, k); removed++; } }
    for (const [i] of list(run.done)) { const k = `${id}:${i}`; if (!s.completed.has(k) && !s.skipped.has(k)) { s.completed.add(k); s.hist.push(k); added++; } }
  }
  if (added || removed) save(key, s);
  return { ok: true, added, removed };
}
export const guideCurrent = (key) => sess(key).current;
export const progressFile = (key) => progFile(key);
// « Étape faite » (bouton de l'app ou de l'IA) et « revenir » (annule les étapes faites à partir de celle-ci)
export function guideMark({ key, guide: id, step }) { const s = sess(key); id ||= s.current;
  if (Number(step) === -1) { if (s.settings.shop?.[id]) s.settings.shop[id].done = true; return rendu(key, s); } // « Achats » faits
  const k = `${id}:${step}`; if (!s.completed.has(k)) { s.completed.add(k); s.hist.push(k); }
  (s.settings.marks ||= {})[k] = Math.floor(Date.now() / 1000); // un « Retour » fait en jeu avant ce moment ne l'annule pas
  s.lastWhy = { step: Number(step), why: "marquée faite" }; return rendu(key, s); }
export function guideSkip({ key, guide: id, step, quest }) {
  const s = sess(key); id ||= s.current;
  if (Number(step) === -1) { if (s.settings.shop?.[id]) s.settings.shop[id].done = true; return rendu(key, s); }
  if (quest) s.skipped.add(`q:${quest}`); else { s.skipped.add(`${id}:${step}`); s.hist.push(`${id}:${step}`); s.lastWhy = { step: Number(step), why: "passée" }; }
  return rendu(key, s);
}
// « Aller à l'étape N » (assistant) : les étapes d'avant sont passées (sauf celles déjà faites), N et la suite sont revues d'après
// le perso du joueur. Marche aussi pour revenir en arrière.
export function guideGoto({ key, guide: id, step }) {
  const s = sess(key); id ||= s.current;
  const G = id && exists(id) ? guide(id) : null, n = Number(step);
  if (!G) return { ok: false, erreur: "aucun guide en cours" };
  if (!Number.isInteger(n) || n < 0 || n >= G.steps.length) return { ok: false, erreur: `étape ${n + 1} hors du guide (1 à ${G.steps.length})` };
  for (const k of [...s.completed, ...s.skipped]) { const [g, i] = k.split(":"); if (g === id && Number(i) >= n) forget(s, k); }
  for (let j = 0; j < n; j++) if (!s.completed.has(`${id}:${j}`)) s.skipped.add(`${id}:${j}`);
  planReset(s);
  s.lastWhy = { step: n, why: `placé à l'étape ${n + 1} sur demande` };
  return rendu(key, s, { step: n });
}
// keepManual (bouton « Recommencer ») : les étapes que le jeu ne peut pas confirmer (maître, marchand, pierre de foyer, vol…) et déjà
// faites restent faites ; tout le reste (passées, et faites que le jeu revérifie : quêtes, sacs, niveau…) est revu d'après le perso du joueur.
const VERIFIABLE = new Set(["accept", "turnin", "complete", "collect", "xp", "money", "skill", "rep", "buy", "auction", "craft"]);
export function guideReset({ key, guide: id, from = 0, keepManual = false }) {
  const s = sess(key); id ||= s.current;
  planReset(s);
  if (keepManual) {
    const G = guide(id), me = charState(key).me; // seulement les actions qui concernent ce perso (classe, race…)
    const manual = (i) => { const st = G?.steps?.[i]; return !!st && !st.actions.some((a) => VERIFIABLE.has(a.t) && applies(a.cond, me)); };
    for (const k of [...s.skipped]) { const [g, i] = k.split(":"); if (g === id && Number(i) >= from) forget(s, k); }
    for (const k of [...s.completed]) { const [g, i] = k.split(":"); if (g === id && Number(i) >= from && !manual(Number(i))) forget(s, k); }
    for (const k of [...s.visited.keys()]) { const [g, i] = k.split(":"); if (g === id && parseInt(i, 10) >= from && !manual(parseInt(i, 10))) s.visited.delete(k); }
    return rendu(key, s);
  }
  for (const k of [...s.completed, ...s.skipped]) { const [g, i] = k.split(":"); if (g === id && Number(i) >= from) forget(s, k); }
  for (const k of [...s.visited.keys()]) { const [g, i] = k.split(":"); if (g === id && parseInt(i, 10) >= from) s.visited.delete(k); }
  return rendu(key, s);
}
// « revenir » : défait la dernière étape faite du guide en cours (et ce qui a été passé après elle)
// Une étape que le jeu revalide aussitôt (quête rendue, objet dans les sacs) ne ramène à rien : on remonte jusqu'à une qui reste ouverte.
export async function guideBack({ key, pos, live }) {
  const s = sess(key), id = s.current;
  if (!id) return { ok: false };
  const hist = [...s.hist], avant = [new Set(s.completed), new Set(s.skipped)];
  for (let n = 0; n < 200; n++) {
    const r = defait(key, s, id);
    if (!r) break;
    const k = `${id}:${r.step}`;
    const e = await guideState({ key, guide: id, pos, live, noRoute: true }).catch(() => null);
    if (!s.completed.has(k) && !s.behind?.has(k) && !(e && (e.finished || e.switched))) return rendu(key, s, r);
    while (s.hist.length && s.hist.at(-1) === k) s.hist.pop();
  }
  // tout est réellement fait : rien ne change
  s.hist = hist; for (const k of avant[0]) s.completed.add(k); for (const k of avant[1]) s.skipped.add(k);
  return rendu(key, s, { step: null });
}
function defait(key, s, id) {
  // la dernière étape VALIDÉE (historique), sinon la plus loin dans le guide
  let k = null;
  while (s.hist.length && !k) { const h = s.hist.pop(); if (h.startsWith(id + ":") && (s.completed.has(h) || s.skipped.has(h))) k = h; }
  if (!k) {
    const mine = [...s.completed, ...s.skipped].filter((x) => x.startsWith(id + ":")).map((x) => Number(x.split(":")[1])).filter(Number.isFinite);
    if (!mine.length) return null;
    k = `${id}:${Math.max(...mine)}`;
  }
  forget(s, k); planReset(s);
  return { step: Number(k.split(":")[1]) };
}
export function guideStart({ key, guide: id }) {
  const s = sess(key);
  if (id && !exists(id)) throw new Error("Guide inconnu");
  s.current = id || null;
  if (id) s.settings.choisiAt = Math.floor(Date.now() / 1000); // le jeu quitte alors le guide suivant s'il y était passé seul
  return rendu(key, s, { current: s.current });
}
export function guideSettings({ key, settings }) {
  const s = sess(key);
  if (settings && typeof settings === "object") { for (const k of ["groupQuests", "dungeons", "noDeathSkip", "reagents"]) if (k in settings) s.settings[k] = settings[k]; return { ...rendu(key, s), settings: s.settings }; }
  return { settings: s.settings };
}

// ---------------------------------------------------------------- noms en français
const Q = new Map();
// noms français venus de Wowhead Forever pour les quêtes que la base n'a pas, ou seulement en anglais (outil quests-names-fr.mjs)
let NOMS = null;
// objectifs lus dans la fiche française Wowhead (« - Etoffe de laine x 60 », « Parler à Milly Osworth. ») quand la base n'en a pas
function wowheadObjs(id) {
  const t = nomsFr()[id]?.texte;
  if (!t) return [];
  const lines = t.split("\n").slice(1).map((l) => l.trim()).filter((l) => l && !/^(Requirements|Conditions|Exigences|Prérequis)\s*:?$/i.test(l));
  // seulement ce qui est sûr : « - objet x N », ou une consigne courte (pas un texte d'ambiance)
  const items = lines.map((l) => l.match(/^-\s*(.+?)\s+x\s*(\d+)$/)).filter(Boolean).map((m) => `Récupérer ${m[2]} × ${m[1]}`);
  if (items.length) return items;
  const l = lines.find((x) => !/^-/.test(x));
  return l && l.length <= 90 && !/[&<>:]|\bvous\b.*\bvous\b/.test(l) ? [l.replace(/\.$/, "")] : [];
}
const nomsFr = () => { if (!NOMS) { try { NOMS = JSON.parse(fs.readFileSync(new URL("../data/quests/noms-fr.json", import.meta.url), "utf8")); } catch { NOMS = {}; } } return NOMS; };
const qInfo = (id) => {
  if (Q.has(id)) return Q.get(id);
  let v = null;
  try { const r = dbs().G.prepare("SELECT name, name_en, level, req_level, objectives_fr, data FROM quest WHERE id = ?").get(id); v = r ? { ...r, d: jparse(r.data) || {} } : null; } catch { /* base absente */ }
  const w = nomsFr()[id];
  if (w && (!v || !v.name || v.name === v.name_en)) v = { ...(v || { level: null, req_level: null, objectives_fr: null, d: {} }), name: w.nom };
  // nom anglais dans la base : une autre quête du même nom est souvent traduite
  // (Wowhead met entre crochets les noms pas encore traduits)
  const en = /^\[(.+)\]$/.exec(v?.name || "")?.[1] || (v?.name && v.name === v.name_en ? v.name_en : null);
  if (en) v = { ...v, name: one("SELECT name FROM quest WHERE name_en = ? AND name <> name_en LIMIT 1", en)?.name || en };
  Q.set(id, v); return v;
};
// objectifs sans quête que le jeu vérifie lui-même (voir action())
const CHECKED = new Set(["xp", "skill", "money", "rep", "collect", "buy", "auction", "craft", "learn", "equip", "trainer"]);
// première étape du guide où l'on prend chaque quête
const FA = new WeakMap();
const firstAccept = (G) => { if (!FA.has(G)) { const m = new Map(); G.steps.forEach((st, i) => { for (const a of st.actions) if (a.t === "accept" && a.id && !m.has(a.id)) m.set(a.id, i); }); FA.set(G, m); } return FA.get(G); };
// objets qui lancent une quête (base du jeu, startedBy : { "1": PNJ, "2": objets du décor, "3": objets })
const SI = new Map();
const startItems = (q) => { if (!SI.has(q)) { let v = []; try { const sb = jparse(dbs().G.prepare("SELECT data FROM quest WHERE id = ?").get(q)?.data)?.startedBy; v = (Array.isArray(sb) ? sb[2] : sb?.["3"]) || []; } catch { /* base absente */ } SI.set(q, v.flat().map(Number)); } return SI.get(q); };
const one = (sql, ...a) => { try { return dbs().G.prepare(sql).get(...a); } catch { return null; } };
const idEn = (n) => { try { return npcIdByEn(n); } catch { return null; } }, idAny = (n) => { try { return npcIdByName(n); } catch { return null; } }; // base absente : null
const npcFr = (en) => { if (!en) return null; const id = idEn(en); return (id && npcById(id)) || npcNoms()[en] || en; };
// noms français des PNJ que la base n'a qu'en anglais (Wowhead Forever, outil npcs-names-fr.mjs)
let NPCN = null;
const npcNoms = () => { if (!NPCN) { try { NPCN = JSON.parse(fs.readFileSync(new URL("../data/quests/pnj-fr.json", import.meta.url), "utf8")); } catch { NPCN = {}; } } return NPCN; };
// noms français officiels des créatures que le client de ce PC a déjà vues (cache du jeu Cache/WDB/frFR/creaturecache.wdb :
// fiches « identifiant (4 octets), taille (4), données » dont la première chaîne est le nom)
const WDBS = new Map();
const wdbNames = (file = "creaturecache.wdb") => {
  if (!WDBS.has(file)) {
    // le jeu vide ce cache de temps en temps : les noms déjà vus sont gardés
    const now = readWdb(file), keep = path.join(DATA_DIR, `noms-vus-${file.replace(/\.wdb$/, "")}.json`);
    let old = {}; try { old = JSON.parse(fs.readFileSync(keep, "utf8")); } catch { /* première fois */ }
    const all = new Map([...Object.entries(old).map(([k, v]) => [Number(k), v]), ...now]);
    if (all.size > Object.keys(old).length) { try { saveFile(keep, JSON.stringify(Object.fromEntries(all))); } catch { /* disque plein : relu la prochaine fois */ } }
    WDBS.set(file, all);
  }
  return WDBS.get(file);
};
function readWdb(file) {
  const WDB = new Map();
  try {
    const b = fs.readFileSync(path.join(WOW_DIR, "Cache", "WDB", "frFR", file));
    let o = 24;
    while (o + 8 <= b.length) {
      const id = b.readUInt32LE(o), n = b.readUInt32LE(o + 4);
      if (!n || o + 8 + n > b.length) break;
      const p = b.subarray(o + 8, o + 8 + n);
      // première suite de caractères imprimables qui est de l'UTF-8 valide avec des lettres (le nom ; avant lui, des champs binaires)
      for (let i = 0; i < p.length;) {
        while (i < p.length && p[i] < 32) i++;
        let j = i; while (j < p.length && p[j] >= 32) j++;
        const t = p.subarray(i, j).toString("utf8");
        if (j - i >= 3 && !t.includes("\uFFFD") && /^[\p{L}][\p{L}\p{M} '’.,:-]+$/u.test(t)) { WDB.set(id, t); break; }
        i = j + 1;
      }
      o += 8 + n;
    }
  } catch { /* pas de cache (client anglais, jeu jamais lancé) */ }
  return WDB;
}
const HOMO = new Map();
const homonyme = (en) => { if (!HOMO.has(en)) HOMO.set(en, one("SELECT name FROM npc WHERE name_en = ? AND name <> name_en LIMIT 1", en)?.name || null); return HOMO.get(en); };
const npcById = (id) => {
  if (!id) return null;
  const r = one("SELECT name, name_en FROM npc WHERE id = ?", id);
  if (!r) return wdbNames().get(id) || null;
  // sans nom français dans la base : celui vu en jeu, celui livré, puis celui d'une créature du même nom déjà traduite
  return r.name === r.name_en ? wdbNames().get(id) || npcNoms()[r.name_en] || homonyme(r.name_en) || r.name : r.name;
};
const itemFr = (id, fallback) => one("SELECT name FROM item WHERE id = ?", id)?.name || fallback || `objet ${id}`;
const bracket = (t) => /\[([^\]]+)\]/.exec(String(t || ""))?.[1] || null; // « Use the [Nom] » des guides RestedXP
const spellFr = (id) => one("SELECT name FROM spell WHERE id = ?", id)?.name || `sort ${id}`;
const areaFr = (id) => one("SELECT name FROM area WHERE id = ?", id)?.name || null;
const uimapFr = (id) => one("SELECT name FROM uimap WHERE id = ?", id)?.name || null;
let OBJ_FR = null; // noms Wowhead (objets neufs de Forever), voir engine/tools/objects-names-fr.mjs
const objWh = (id) => { if (!OBJ_FR) { try { OBJ_FR = JSON.parse(fs.readFileSync(new URL("../data/guides/objets-fr.json", import.meta.url), "utf8")); } catch { OBJ_FR = {}; } } return OBJ_FR[id] || null; };
const objFr = (id) => { const r = one("SELECT name, name_en FROM object WHERE id = ?", id); return (r && r.name && r.name !== r.name_en ? r.name : null) || objWh(id) || wdbNames("gameobjectcache.wdb").get(id) || r?.name || null; };
const contOf = (uimap) => one("SELECT map_id FROM uimap_area WHERE uimap_id = ?", uimap)?.map_id ?? null;
const factionFr = (id) => one("SELECT name FROM faction WHERE id = ?", id)?.name || null;
const skillFr = (id) => one("SELECT name FROM skill_line WHERE id = ?", id)?.name || null;
// textes des guides traduits en français (engine/data/guides/fr.json, outil guides-i18n.mjs) ; repères {npc:123} gardés
let FR = null, FR_AT = 0;
const frDict = () => {
  const f = new URL("fr.json", BASE);
  let m = 0; try { m = fs.statSync(f).mtimeMs; } catch { /* pas encore traduit */ }
  if (!FR || m > FR_AT) { try { FR = JSON.parse(fs.readFileSync(f, "utf8")); } catch { FR = {}; } FR_AT = m; }
  return FR;
};
const tr = (t) => (t && typeof t === "string" && frDict()[t]) || t;
// textes à trous « {npc:123} », « {quest:45} » : noms français de la base, sinon ceux du guide (traduits d'abord)
// panneau du jeu (objet dont le nom est un lieu) : « Boat to Auberdine » -> « Bateau pour Auberdine », « Old Town » -> « Vieille ville »
let LIEUX_EN = null;
function placeEnFr(en) {
  if (!LIEUX_EN) { try { LIEUX_EN = JSON.parse(fs.readFileSync(new URL("../data/guides/lieux-en.json", import.meta.url), "utf8")); } catch { LIEUX_EN = {}; } }
  const r = LIEUX_EN[en] || LIEUX_EN[`The ${en}`] || LIEUX_EN[`${en} City`] || LIEUX_EN[en.replace(/^The /, "")];
  if (!r) return subzoneFr(en);
  const [k, id] = r.split(":");
  return k === "zone" ? uimapFr(Number(id)) : areaFr(Number(id));
}
// sous-zones (quartiers de ville, auberges, grottes) : tables du client (outil sous-zones-build.mjs)
let SUBZ = null;
function subzoneFr(en) {
  SUBZ ||= JSON.parse(fs.readFileSync(new URL("../data/guides/sous-zones-fr.json", import.meta.url), "utf8"));
  return SUBZ[en] || SUBZ[en.replace(/^The /, "")] || null;
}
// titre d'un guide RestedXP : « 17-22 Stonetalon/Barrens/Ashenvale » -> « Serres-Rocheuses / Les Tarides / Orneval » (niveaux affichés à part)
const ZONE_ABBR = { Northshire: "Northshire Valley", Elwynn: "Elwynn Forest", Redridge: "Redridge Mountains", Tirisfal: "Tirisfal Glades", Stonetalon: "Stonetalon Mountains",
  Arathi: "Arathi Highlands", Alterac: "Alterac Mountains", STV: "Stranglethorn Vale", Stranglethorn: "Stranglethorn Vale", Dustwallow: "Dustwallow Marsh", "Un'Goro": "Un'Goro Crater",
  "UnGoro Crater": "Un'Goro Crater", WPL: "Western Plaguelands", Western: "Western Plaguelands", "Western PL": "Western Plaguelands", "Eastern PL": "Eastern Plaguelands",
  Stockades: "The Stockade", RFD: "Razorfen Downs", "Excavation Site": null, Barrens: "The Barrens", Hinterlands: "The Hinterlands" };
const RACE_FR = { Orc: "orcs", Troll: "trolls", Tauren: "taurens", Undead: "morts-vivants", Scourge: "morts-vivants", Human: "humains", Dwarf: "nains", Gnome: "gnomes", NightElf: "elfes de la nuit", Skyborne: "Skyborne" };
function zonePartFr(p) {
  const m = /^(Northern|Southern) (.+)$/.exec(p);
  if (m && !signFr(p)) { const z = zonePartFr(m[2]); return z ? `${z} (${m[1] === "Northern" ? "nord" : "sud"})` : null; }
  if (p === "Excavation Site") return "Site de fouilles";
  return (signFr(p) || signFr(ZONE_ABBR[p] || "") || null)?.replace(/’/g, "'");
}
function guideTitleFr(t) {
  const m = /^[\d_-]+\s+(.*)$/.exec(t || "");
  if (!m) return t;
  let rest = m[1], tags = [];
  rest = rest.replace(/\s*\((Standalone|Hunter|[A-Za-z]+\/[A-Za-z]+)\)/g, (_, x) => { tags.push(x === "Standalone" ? "seul" : x === "Hunter" ? "chasseur" : x.split("/").map((r) => RACE_FR[r] || r).join("/")); return ""; });
  rest = rest.replace(/\s+(part \d|I{1,2}|2|Hunter)$/i, (x) => { const v = x.trim(); tags.push(/hunter/i.test(v) ? "chasseur" : /^(I|part 1)$/i.test(v) ? "partie 1" : "partie 2"); return ""; }).replace(/Marsh2$/, "Marsh");
  const fr = rest.split("/").map((p) => zonePartFr(p.trim()) || p.trim()).join(" / ");
  return tags.length ? `${fr} (${tags.join(", ")})` : fr;
}
function signFr(en) {
  const m = /^(Boat|Zeppelin|Ship|Ferry) to (.+)$/i.exec(en);
  if (m) { const p = placeEnFr(m[2]); return p ? `${/zeppelin/i.test(m[1]) ? "Zeppelin" : "Bateau"} pour ${p}` : null; }
  return placeEnFr(en);
}
// « dans Les Tarides », « de Le Sépulcre » : article du nom de lieu accordé à la phrase
const ARTICLE = { the: { La: "la", Le: "le", Les: "les" }, The: { La: "La", Le: "Le", Les: "Les" }, le: { La: "la", Le: "le", Les: "les" }, la: { La: "la", Le: "le", Les: "les" }, les: { La: "la", Le: "le", Les: "les" }, de: { Le: "du", Les: "des" }, "à": { Le: "au", Les: "aux" } };
function fill(text, G) {
  if (!text) return text;
  text = tr(text);
  return String(text).replace(/\{(\w+):(\d+)\}/g, (_, k, id) => {
    const n = Number(id);
    const fr = k === "npc" ? npcById(n) : k === "quest" ? qInfo(n)?.name : k === "item" ? itemFr(n) : k === "spell" ? spellFr(n) : k === "zone" ? uimapFr(n) : k === "area" ? areaFr(n) : k === "object" ? objFr(n) : k === "skill" ? skillFr(n) : k === "faction" ? factionFr(n) : null;
    const en = G?.names?.[`${k}:${id}`];
    const common = k === "object" && en ? FR_OBJ.find(([re]) => re.test(en))?.[1] || signFr(en) : null; // objets courants (forge, feu de cuisine…), panneaux
    return (fr && !/^(objet|sort) \d+$/.test(fr) && !(k === "object" && fr === en && common) ? fr : null) || common || en || `${k} ${id}`;
  }).replace(/\b([Dd])e ([AEIOUÂÉÈÊÎÔÛ])/g, "$1'$2") // « de Orgrimmar » -> « d'Orgrimmar »
    .replace(/(?<![\p{L}'’«])(?:(the|The|le|la|les|dans|vers|pour|de|à) )(La|Le|Les) (?=[A-ZÀ-Þ])/gu, (m, a, b) => `${ARTICLE[a]?.[b] ?? `${a} ${b.toLowerCase()}`} `)
    .replace(/(?<![\p{L}'’])(le|la) (?=[AEIOUÂÀÉÈÊÎÔÛ][a-zà-ÿ])/gu, "l'"); // « le Equipement » -> « l'Equipement »
}
// vols : « Fly to Crossroads » -> nom du point de vol en français (le plus proche de l'arrivée, sinon le nom anglais)
const taxiFr = (en, horde = null, node = null) => {
  if (!en && !node) return null;
  const id = node || taxiId(en, horde) || taxiId(en, false); // faction inconnue : même zone, l'un ou l'autre nom convient
  return (id && one("SELECT name FROM taxi_node WHERE id = ?", id)?.name) || en;
};
// XP pour passer au niveau suivant (WoW Classic, niveaux 1 à 59)
export const XP_TO_LEVEL = [0, 400, 900, 1400, 2100, 2800, 3600, 4500, 5400, 6500, 7600, 8800, 10100, 11400, 12900, 14400, 16000, 17700, 19400, 21300, 23200,
  25200, 27300, 29400, 31700, 34000, 36400, 38900, 41400, 44300, 47400, 50800, 54500, 58600, 62800, 67100, 71600, 76100, 80800, 85700, 90700,
  95800, 101000, 106300, 111800, 117500, 123200, 129100, 135100, 141200, 147500, 153900, 160400, 167100, 173900, 180800, 187900, 195000, 202300, 209800];
const money = (c) => { c = Math.round(c); const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100; return [g && `${g} po`, s && `${s} pa`, (cu || (!g && !s)) && `${cu} pc`].filter(Boolean).join(" "); };
const STANDING = ["", "Détesté", "Hostile", "Inamical", "Neutre", "Amical", "Honoré", "Révéré", "Exalté"];
const itemIdOf = (link) => Number(/item:(\d+)/.exec(String(link || ""))?.[1]) || null;

// ---------------------------------------------------------------- état du perso
function charState(key, live) {
  const r = dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  const d = jparse(r?.data) || {};
  const log = new Map();
  for (const q of Array.isArray(d.quests) ? d.quests : Object.values(d.quests || {})) if (q && q.id) log.set(Number(q.id), q);
  const bagCount = new Map();
  let free = 0;
  for (const [bag, b] of Object.entries(d.bags || {})) {
    if (Number(bag) < 0) continue;
    const items = Array.isArray(b?.items) ? b.items : Object.values(b?.items || {});
    if (!sacSpecial(b?.bag)) free += Math.max(0, (b?.size || 0) - items.length);
    for (const it of items) bagCount.set(Number(it.id), (bagCount.get(Number(it.id)) || 0) + (it.count || 1));
  }
  // butin à revendre : objets gris des sacs, au prix du vendeur (base du jeu)
  let junk = 0;
  try {
    const q = dbs().G.prepare("SELECT quality, sell_price FROM item WHERE id = ?");
    for (const [id, n] of bagCount) { const r2 = q.get(id); if (r2 && r2.quality === 0 && r2.sell_price > 0) junk += r2.sell_price * n; }
  } catch { /* base du jeu absente */ }
  const s = sess(key);
  const doneSet = new Set((d.completedQuests || []).map(Number));
  // la suite d'une quête est dans le journal : la quête d'avant est forcément rendue (base du jeu : quêtes préalables), même si le
  // journal reçu en direct la montre encore (addon < 0.13.12 : sous un titre replié, une quête rendue n'est jamais signalée disparue)
  try {
    const pre = dbs().G.prepare("SELECT data FROM quest WHERE id = ?");
    for (const id of [...log.keys()]) {
      const qd = jparse(pre.get(id)?.data);
      const req = [...((qd?.preQuestSingle || []).length === 1 ? qd.preQuestSingle : []), ...(qd?.preQuestGroup || [])].map(Number).filter((x) => x > 0 && x !== id);
      for (const x of req) { doneSet.add(x); log.delete(x); }
    }
  } catch { /* base du jeu absente */ }
  let goneNew = false;
  // liste des quêtes rendues du jeu, relevée après la disparition et sans la quête : elle a été abandonnée, le guide la repropose.
  // Une quête répétable n'est jamais dans cette liste : l'addon a noté qu'elle a été rendue.
  const journalA = Math.max(d.ts?.liveQuests || 0, d.ts?.quests || 0) || d.updated || 0;
  if (d.ts?.completed) for (const id of new Set([...s.gone, ...s.wasDone])) {
    if (doneSet.has(id) || log.has(id) || d.ts.completed < (s.goneAt[id] ?? journalA) || rendue(key, id)) continue;
    s.gone.delete(id); s.wasDone.delete(id); s.seen.delete(id); s.removed.add(`q${id}`); delete s.goneAt[id]; reprendQuete(s, id); goneNew = true;
  }
  // disparue du journal : rendue si on l'a vue terminée (sinon abandonnée, ou journal pas encore à jour)
  for (const id of s.seen) if (!log.has(id) && !doneSet.has(id) && !s.gone.has(id) && s.wasDone.has(id)) { s.gone.add(id); s.goneAt[id] = journalA; goneNew = true; }
  for (const [id, q] of log) if ((q.complete || (Array.isArray(q.objectives) && q.objectives.length && q.objectives.every((o) => o?.done))) && !s.wasDone.has(id)) { s.wasDone.add(id); goneNew = true; }
  for (const id of [...s.gone]) if (doneSet.has(id) || log.has(id)) { s.gone.delete(id); delete s.goneAt[id]; goneNew = true; } // le /reload a confirmé (ou la quête est revenue)
  for (const id of log.keys()) s.seen.add(id);
  if (goneNew) save(key, s);
  const equip = new Map();
  for (const [slot, link] of Object.entries(d.equipment || {})) { const id = itemIdOf(link); if (id) equip.set(Number(slot), id); }
  const skills = new Map(); // métiers et compétences : id de ligne et nom -> rang
  for (const sk of d.skills || []) { skills.set(Number(sk.id), sk.rank); skills.set(String(sk.name).toLowerCase(), sk.rank); }
  const recipes = new Set();
  for (const p of Object.values(currentProfessions(d))) for (const rc of p?.recipes || []) { if (rc.id) recipes.add(Number(rc.id)); if (rc.itemID) recipes.add(-Number(rc.itemID)); }
  const reps = new Map((d.reputations || []).map((x) => [Number(x.id), x]));
  const pos = d.position || {};
  const level = live?.level ?? d.level ?? 1;
  return {
    d, me: { CLASS: d.classFile || "", race: d.raceFile || "", faction: d.faction || "", level, sex: d.sex },
    level, xpFrac: live?.xpFrac ?? (d.xp && d.xp.max ? d.xp.cur / d.xp.max : 0),
    money: live?.money ?? d.money ?? 0, free, junk,
    log, done: doneSet, bagCount, equip, skills, recipes, reps,
    spells: new Set((d.spells || []).map((x) => Number(x.id))),
    spellNames: new Set((d.spells || []).map((x) => `${x.name}|${x.rank || ""}`)),
    spellMax: (d.spells || []).reduce((m, x) => { const id = Number(x.id); if (x.name && id > (m.get(x.name) || 0)) m.set(x.name, id); return m; }, new Map()), // plus haut rang connu par sort // « Frappe héroïque|Rang 3 » : pour la liste du maître de classe
    taxi: knownTaxi(d) || new Set(),
    bind: d.bind || null, mapID: live?.mapID ?? pos.mapID ?? null, subzone: (live ? live.subzone : pos.subzone) ?? null, zone: pos.zone || null, s,
    // âge des données (secondes) : journal et sacs (direct ou /reload), sorts / vols / métiers (/reload seulement)
    age: (() => { const now = Date.now() / 1000, t = d.ts || {}; const a = (x) => (x ? Math.max(0, Math.round(now - x)) : null);
      return { journal: a(Math.max(t.liveQuests || 0, t.quests || 0, t.completed || 0) || d.updated), sacs: a(Math.max(t.liveBags || 0, t.bags || 0) || d.updated), reload: a(d.updated) }; })(),
  };
}
// carquois, giberne, sac d'âmes, sac de métier : le butin ordinaire n'y entre pas
const sacSpecial = (lien) => { const id = Number(/item:(\d+)/.exec(lien || "")?.[1]); if (!id) return false; const r = one("SELECT class, subclass FROM item WHERE id = ?", id); return !!r && (r.class === 11 || (r.class === 1 && r.subclass > 0)); };
const turnedIn = (C, id) => C.done.has(id) || (C.s.gone.has(id) && !C.log.has(id));
// noms de compétences de RestedXP -> lignes de compétence du jeu
const SKILL_ID = { firstaid: 129, blacksmithing: 164, leatherworking: 165, alchemy: 171, herbalism: 182, cooking: 185, mining: 186, tailoring: 197, engineering: 202, enchanting: 333, fishing: 356, skinning: 393, riding: 762, lockpicking: 633 };
// rang d'une compétence ; -1 si pas apprise (comme GetSkillLevel de RestedXP)
const skillOf = (C, a) => {
  const id = Number(a.skillLine) || SKILL_ID[String(a.skill || "").toLowerCase().replace(/[\s_-]/g, "")];
  return (id && C.skills.get(id)) ?? C.skills.get(String(a.skill || "").toLowerCase()) ?? -1;
};

// niveau / XP atteint (calcul de functions.lua) : xp < 0 = à N points du niveau ; xp >= 1 = N points dans le niveau ; 0 <= xp < 1 = fraction
function xpReached(C, a) {
  const L = a.level, xp = a.xp || 0, lv = C.level, max = XP_TO_LEVEL[lv] || 1e9, cur = C.xpFrac * max;
  if (xp < 0) return lv >= L || (lv === L - 1 && cur >= max + xp);
  if (xp >= 1) return lv > L || (lv === L && cur >= xp);
  return lv > L || (lv === L && cur >= max * xp);
}

// ---------------------------------------------------------------- l'étape vaut-elle pour ce perso, maintenant ?
// Filtres de RestedXP (RXPGuides.lua, stepLogic) : groupe, hardcore, saisons, donjons, niveau max ; puis conditions de quêtes, d'objets, de lieu…
// renvoie false (cachée), true (montrée) ou "skip" : condition « passe l'étape si » remplie -> faite pour de bon (step.completed de RestedXP)
function shown(st, C, G) {
  const me = C.me;
  if (!condAll(st.cond, me)) return false;
  if (C.s.skipped.has(`${G.id}:${st.i}`)) return false;
  if (st.ps?.via) return false;
  { const t = C.s.settings.profTarget?.[G.id], sc = t && st.section ? G.sections?.[st.section - 1] : null; if (sc && sc.from >= t) return false; } // au-delà de l'objectif de métier // Polestar : étape « de passage », indication sur le chemin de la suivante (jamais l'étape en cours)
  for (const t of ["hardcore", "hardcoreserver", "som", "ssf", "season"]) if (tag(st, t, me) != null && !(t === "season" && /\b0\b/.test(tag(st, t, me)))) return false;
  const xr = tag(st, "xprate", me);
  if (xr != null) { const m = /^([<>]?)\s*([\d.]+)-?([\d.]*)/.exec(xr) || []; const a = Number(m[2]), b = Number(m[3]) || 4095; if (m[1] === "<" ? !(1 < a) : m[1] === ">" ? !(1 > a) : !(1 >= a && 1 <= b)) return false; }
  const acts = st.actions.filter((a) => applies(a.cond, me));
  const set = C.s.settings;
  for (const a of acts) {
    switch (a.t) {
      case "dungeon": if (!a.not && !(set.dungeons || []).map((x) => String(x).toUpperCase()).includes(String(a.dungeon).toUpperCase())) return false; if (a.not && (set.dungeons || []).map((x) => String(x).toUpperCase()).includes(String(a.dungeon).toUpperCase())) return false; break;
      case "group": if (!set.groupQuests) return false; break;
      case "solo": if (set.groupQuests) return false; break;
      case "maxlevel": if (a.level && C.level > a.level) return "skip"; break;
      case "xp": if (a.skipstep && xpReached(C, a) === !a.reverse) return "skip"; break;
      case "isOnQuest": if (!a.ids.every((id) => C.log.has(id))) return false; break;
      case "isNotOnQuest": if (a.ids.some((id) => C.log.has(id))) return false; break;
      case "isQuestTurnedIn": if (!a.ids.every((id) => turnedIn(C, id))) return false; break;
      case "isQuestAvailable": if (a.ids.some((id) => turnedIn(C, id))) return false; break;
      case "isQuestComplete": if (!a.ids.every((id) => C.log.get(id)?.complete)) return false; break;
      case "isQuestNotTurnedIn": if ((a.ids || []).some((id) => turnedIn(C, id))) return false; break;
      case "isQuestNotComplete": if ((a.ids || []).some((id) => C.log.get(id)?.complete)) return false; break;
      case "itemcount": { const n = C.bagCount.get(a.item) || 0; if (a.op === "<" ? !(n < a.count) : a.op === ">" ? !(n > a.count) : !(n >= a.count)) return false; break; }
      case "spellmissing": if (!knowsSpell(C, a.spell)) return false; break;
      // « passe l'étape si » : le joueur est déjà dans la zone, la pierre du joueur est déjà liée là, la pierre du joueur est en recharge, l'arme du joueur fait déjà assez de dégâts…
      case "zoneskip": if (C.mapID != null && (a.zones || []).includes(C.mapID) === !(a.flags & 1)) return "skip"; break;
      case "subzoneskip": { const nm = areaFr(a.area); if (nm && C.subzone != null && (nm === C.subzone) === !(a.flags & 1)) return "skip"; break; }
      case "bindlocation": { const nm = areaFr(a.area); if (nm && C.bind && (nm === C.bind) === !(a.flags & 1)) return "skip"; break; }
      case "cooldown": if (a.kind === "item" && a.cdId === 6948) { const left = Math.max(0, C.s.hsAt + 3600e3 - Date.now()) / 1000; if (a.op === "<" ? left < a.secs : left > a.secs) return "skip"; } break;
      case "itemStat": { const v = itemStat(C, a); if (v != null && !(a.op === "<" ? v < a.value : a.op === ">" ? v > a.value : v === a.value)) return "skip"; break; }
      case "skill": if (a.skipstep) { const v = skillOf(C, a); if ((v >= a.value) === !a.below) return "skip"; } break;
      // « .money <X » (functions.lua) : l'étape est passée quand le joueur a moins de X (le joueur ne peut pas payer cet entraînement)
      case "money": if (a.op === "<") { const byClass = (a.byClass || []).find((x) => applies(x.cond, C.me)); const need = byClass ? byClass.copper : Math.round(a.gold * 10000); if (C.money < need) return "skip"; } break;
      case "reputation": { const r = C.reps.get(a.faction); const want = STANDING.indexOf(a.standing) > 0 ? STANDING.indexOf(a.standing) : Number(a.standing); if (r && want && r.reaction >= want) return "skip"; break; }
    }
  }
  // conditions « when » de Polestar (toutes doivent tenir ; neg = l'inverse)
  for (const w of st.ps?.when || []) { const r = psWhen(w, C, G); if (r !== null && r === !!w.neg) return false; }
  // guides de métier Polestar : section déjà dépassée par le niveau du joueur dans le métier -> passée
  const sec = st.section && G.sections?.[st.section - 1];
  if (sec?.skillLine && skillOf(C, { skillLine: sec.skillLine }) >= sec.to && !st.actions.some((a) => a.t === "learn" && !C.recipes.has(a.spell) && !C.spells.has(a.spell))) return false;
  if (C.s.settings.noDeathSkip && acts.some((a) => a.t === "deathskip") && !acts.some((a) => ["accept", "turnin", "complete"].includes(a.t))) return false;
  return true;
}
const uimapOfArea = (area) => one("SELECT uimap_id FROM uimap_area WHERE area_id = ?", area)?.uimap_id ?? null;
function psWhen(w, C, G) {
  const cmp = (v, op, n) => (op === ">=" ? v >= n : op === "<=" ? v <= n : op === ">" ? v > n : op === "<" ? v < n : v === n);
  const qs = [].concat(w.q ?? []);
  switch (w.k) {
    case "zone": return C.mapID == null ? null : uimapOfArea(w.area) === C.mapID;
    case "subzone": return C.subzone == null ? null : areaFr(w.area) === C.subzone;
    case "onquest": return qs.some((q) => C.log.has(q));
    case "complete": return qs.some((q) => C.log.get(q)?.complete);
    case "turnedin": return qs.some((q) => turnedIn(C, q));
    case "available": return qs.every((q) => !turnedIn(C, q) && !C.log.has(q)) && (!w.minLevel || C.level >= w.minLevel);
    // repère fait : validé, ou passé parce que déjà derrière le joueur (sinon les étapes qui l'attendent restaient cachées, avec leurs quêtes)
    case "done": { const i = G.steps.findIndex((x) => x.label === w.label); return i >= 0 && (C.s.completed.has(`${G.id}:${i}`) || !!C.behindDone?.has(i)); }
    case "has": return (C.bagCount.get(w.item) || 0) >= (w.n || 1);
    case "group": return !!C.s.settings.groupQuests;
    case "level": return cmp(C.level, w.op || ">=", w.n);
    case "money": return cmp(C.money, w.op || ">=", w.n);
    case "skill": return skillOf(C, { skillLine: w.skillLine, skill: w.name }) >= (w.n || 1);
    case "taxi": return C.taxi.has(w.node);
    case "rep": { const r = C.reps.get(w.faction); return !!r && r.reaction >= w.standing; }
    case "knows": case "spec": return knowsSpell(C, w.spell) || C.recipes.has(w.spell);
    case "equipped": return [...C.equip.values()].includes(w.item);
    case "bound": return !!C.bind && areaFr(w.area) === C.bind;
    case "cooldown": return w.item === 6948 ? Date.now() - C.s.hsAt < 3600e3 : null;
    case "dungeon": return null; // dans une instance ? le direct ne le dit pas encore au guide
    default: return null; // buff, way… : on ne sait pas
  }
}
// lieux possibles (Polestar « candidates » : maîtres, marchands, forges, zones de récolte) : ceux de la faction du joueur, le plus proche
// le lieu choisi est gardé tant qu'un autre n'est pas deux fois plus proche (sinon, en marchant, le guide hésiterait entre deux maîtres)
function pickCandidate(a, C, here, memo) {
  const fac = C.me.faction === "Horde" ? "H" : "A";
  const cls = String(C.me.CLASS || "").toUpperCase();
  const ok = (a.candidates || []).filter((c) => (!c.faction || c.faction.includes(fac)) && (!c.races || c.races.includes(C.me.race) || !c.starter)
    && (!c.classes?.length || !cls || c.classes.includes(cls))); // maître de classe : celui de la classe du joueur
  if (!ok.length) return null;
  const w = ok.map((c, n) => ({ c, n, at: atOf(c) })).filter((x) => x.at);
  if (!w.length) return null;
  if (!here) return w[0];
  w.sort((x, y) => wdist(here, x.at) - wdist(here, y.at));
  const kept = memo && C.s.visited.has(memo) ? w.find((x) => x.n === C.s.visited.get(memo)) : null;
  const pick = kept && wdist(here, w[0].at) > wdist(here, kept.at) / 2 ? kept : w[0];
  if (memo) C.s.visited.set(memo, pick.n);
  return pick;
}
const rectQ = new Map();
function atOf(c) {
  if (c.map == null || c.x == null) return null;
  if (!rectQ.has(c.map)) rectQ.set(c.map, one("SELECT * FROM uimap_area WHERE uimap_id = ?", c.map));
  const r = rectQ.get(c.map);
  if (!r) return null;
  return { map: c.map, cont: r.map_id, X: r.max_x - (c.y / 100) * (r.max_x - r.min_x), Y: r.max_y - (c.x / 100) * (r.max_y - r.min_y) };
}
// d'où vient l'objet : métier de récolte, ou butin de monstres (Polestar donne alors leur niveau)
const GATHER = { Mining: "minage", Herbalism: "herboristerie", Skinning: "dépeçage", Fishing: "pêche" };
const gatherTxt = (g) => (!g ? "" : g.skill ? ` (${GATHER[g.skill] || "récolte"})` : g.min ? ` (butin des monstres de niveau ${g.min}${g.max && g.max !== g.min ? `-${g.max}` : ""})` : "");
// prix : HV (TSM, sinon Auctionator) et marchand (seulement si un marchand le vend vraiment : prix catalogue sinon)
function priceTxt(C, item, n = 1) {
  try {
    const p = itemPrice(item, { market: marketOf(C.d) });
    const sold = (jparse(one("SELECT data FROM item WHERE id = ?", item)?.data)?.vendors || []).length > 0;
    const hv = C.sansHV ? null : p.ah?.value, pnj = sold ? p.vendorBuy : 0;
    const parts = [];
    if (pnj) parts.push(`${money(pnj * n)} chez le marchand`);
    if (hv) parts.push(`≈ ${money(Math.round(hv * n))} à l'HV`);
    return parts.length ? parts.join(", ") : null;
  } catch { return null; }
}
// dégâts par seconde d'une arme : la base du jeu ne les a pas (seulement la vitesse) -> infobulle Wowhead Forever, gardée en cache.
// Pas encore en cache : on la demande en arrière-plan et l'étape reste affichée (comme RestedXP quand il ne sait pas).
const DPS = new Map();
let DPS_EG = null; // relevés EG Link (CC BY 4.0) : DPS de presque toutes les armes, sans réseau
function weaponDps(id) {
  if (!DPS_EG) { try { DPS_EG = JSON.parse(fs.readFileSync(new URL("../data/items/armes-dps.json", import.meta.url), "utf8")).dps; } catch { DPS_EG = {}; } }
  if (DPS_EG[id] != null) return DPS_EG[id];
  if (DPS.has(id)) return DPS.get(id);
  DPS.set(id, null);
  tooltip("item", id).then((t) => { const m = /\(([\d.,]+) dégâts par seconde\)/.exec(t?.text || ""); DPS.set(id, m ? Number(m[1].replace(",", ".")) : null); }).catch(() => {});
  return null;
}
// statistique d'un objet équipé (dégâts par seconde, qualité, niveau) : base du jeu
function itemStat(C, a) {
  const id = C.equip.get(a.slot);
  if (!id) return a.stat === "QUALITY" || /DAMAGE/.test(a.stat || "") ? 0 : null;
  const r = one("SELECT quality, ilvl, data FROM item WHERE id = ?", id);
  if (!r) return null;
  if (a.stat === "QUALITY") return r.quality;
  if (a.stat === "LEVEL") return r.ilvl;
  if (/DAMAGE_PER_SECOND/.test(a.stat || "")) return weaponDps(id);
  return null;
}

// ---------------------------------------------------------------- une action : { done, check (le jeu peut le dire), text, why, progress }
// qui donne / reprend une quête d'après la base (QuestieDB : startedBy / finishedBy, tableau ou objet à trous)
// QuestieDB : [PNJ], [objets au sol], [objets du sac]
const qPart = (q, field, k) => { const v = q?.d?.[field]; const x = Array.isArray(v) ? v[k] : v?.[String(k + 1)]; return Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : []; };
const qWho = (q, field) => {
  const n = qPart(q, field, 0)[0]; if (n) return npcById(n);
  const o = qPart(q, field, 1)[0]; if (o) return `l'objet « ${objFr(o) || "au sol"} »`;
  const it = qPart(q, field, 2)[0]; if (it) return `l'objet « ${itemFr(it)} » du sac`;
  return null;
};
// « 1h Swords and Staves » -> « Épées à une main et Bâtons »
const WPN = [[/2h Swords?/i, "Épées à deux mains"], [/1h Swords?/i, "Épées à une main"], [/2h Maces?/i, "Masses à deux mains"], [/1h Maces?/i, "Masses à une main"],
  [/2h Axes?/i, "Haches à deux mains"], [/1h Axes?/i, "Haches à une main"], [/Swords?/i, "Épées"], [/Maces?/i, "Masses"], [/Axes?/i, "Haches"], [/Staves|Staff/i, "Bâtons"], [/Daggers?/i, "Dagues"],
  [/Crossbows?/i, "Arbalètes"], [/Bows?/i, "Arcs"], [/Guns?/i, "Armes à feu"], [/Polearms?/i, "Armes d'hast"], [/Thrown/i, "Armes de jet"], [/Fist Weapons?/i, "Armes de pugilat"], [/Wands?/i, "Baguettes"]];
function weaponFr(t) { return t.split(/\s*(?:,|\band\b|&)\s*/i).filter(Boolean).map((x) => WPN.find(([re]) => re.test(x))?.[1] || x).join(" et "); }
// texte d'objectif du jeu : « Sanglier tacheté : 0/10 |4personnage tué:personnages tués; » -> « Sanglier tacheté (personnages tués) »
// |4singulier:pluriel; = code de pluriel de WoW ; la progression est affichée à part
function objText(t, need) {
  let kill = false;
  let s = String(t).replace(/\|4([^:;]*):([^;]*);/g, (_, one, many) => { if (/tué/i.test(one + many)) kill = true; return ""; }); // libellé du compteur : affiché à part
  s = s.replace(/\s*:?\s*\d+\s*\/\s*\d+\s*/g, " ").replace(/\|c[0-9a-f]{8}|\|r/gi, "").replace(/\s+/g, " ").replace(/\s*:\s*$/, "").trim();
  return kill && !/^tuer?\b/i.test(s) ? `Tuer : ${s}` : s;
}
// quêtes d'une même chaîne qui portent le même nom (« Mécénat gobelin » ×3) : « (2e partie) » pour savoir laquelle
let QBASE = null, QPREV = null;
function questPart(id) {
  if (!QBASE) { try { QBASE = JSON.parse(fs.readFileSync(new URL("../data/quests/quests.json", import.meta.url), "utf8")); } catch { QBASE = {}; }
    QPREV = new Map(); for (const [k, v] of Object.entries(QBASE)) if (v?.suite) QPREV.set(Number(v.suite), Number(k)); }
  const q = QBASE[id];
  if (!q?.nom) return null;
  let n = 1, cur = Number(id), guard = 0;
  while (QPREV.has(cur) && guard++ < 20) { const p = QPREV.get(cur); if (QBASE[p]?.nom !== q.nom) break; n++; cur = p; }
  const nextSame = q.suite && QBASE[q.suite]?.nom === q.nom;
  return n > 1 || nextSame ? `${n === 1 ? "1re" : `${n}e`} partie` : null;
}
function action(a, C, who, G) {
  const q = a.id ? qInfo(a.id) : null, part = a.id ? questPart(a.id) : null;
  const qn = q ? `« ${q.name} »${part ? ` (${part})` : ""}` : a.title ? `« ${a.title} »` : `la quête ${a.id}`;
  // donneur / receveur : celui du guide seulement si la base du jeu le confirme (RestedXP met souvent le PNJ de l'étape pour toutes
  // ses quêtes : « auprès de Kebok » pour une quête de Krazek) ; sinon celui de la base
  const field = a.t === "accept" ? "startedBy" : a.t === "turnin" ? "finishedBy" : null;
  let guideOk = true;
  if (field && q) {
    const dbN = qPart(q, field, 0).map(Number), dbAny = dbN.length + qPart(q, field, 1).length + qPart(q, field, 2).length;
    const gid = a.npc ? Number(a.npc) : who ? idAny(who) : a.npcName ? idAny(a.npcName) : null;
    if (dbAny && (a.npc || who || a.npcName)) guideOk = !!gid && dbN.includes(Number(gid));
  }
  const npc = (guideOk && ((a.npc && npcById(a.npc)) || (who && npcFr(who)) || (a.npcName ? npcFr(a.npcName) : null)))
    || (field ? qWho(q, field) : null);
  const note = a.note ? fill(a.note, G) : null;
  switch (a.t) {
    case "accept": {
      // quête pas encore disponible (base du jeu) : niveau requis, ou quête préalable ni rendue ni dans le journal. L'étape n'est pas
      // validée : cachée et signalée, elle revient d'elle-même quand la quête devient disponible
      const doneA = C.log.has(a.id) || turnedIn(C, a.id) || C.s.skipped.has(`q:${a.id}`);
      if (!doneA && q) {
        // exclusive avec une quête que le joueur a déjà prise ou rendue, ou introduction vers une quête déjà prise : plus disponible, pour de bon
        const closedBy = [...(q.d?.exclusiveTo || []), ...(q.d?.breadcrumbForQuestId ? [q.d.breadcrumbForQuestId] : [])].map(Number).find((x) => x && (C.log.has(x) || turnedIn(C, x)));
        // rendue : fermée pour de bon ; choix entre deux quêtes, l'autre seulement dans le journal : cachée, elle revient si le joueur l'abandonne
        if (closedBy) return { check: true, done: true, missing: a.id, ...(turnedIn(C, closedBy) || closedBy === Number(q.d?.breadcrumbForQuestId) ? { explicit: true } : { closed: true }), text: "" };
        const req = Number(q.d?.requiredLevel || 0);
        if (req && C.level < req) return { check: true, done: true, missing: a.id, notYet: `« ${q.name} » (niveau ${req})`, text: "" };
        if (C.done.size >= 5 && a.preInGuide?.length) { // quêtes rendues connues (addon), et quête préalable que le guide fait rendre avant
          const pre = a.preInGuide;
          const miss = pre.find((p) => !turnedIn(C, p) && !C.log.has(p));
          if (miss) return { check: true, done: true, missing: a.id, notYet: `« ${q.name} » (après « ${qInfo(miss)?.name || miss} »)`, text: "" };
        }
      }
      return { check: true, done: doneA, quest: a.id,
      text: `Prendre ${qn}${npc ? (npc.startsWith("l'objet « ") && npc.endsWith(" du sac") ? ` : clic droit sur ${npc.slice(8, -7)} dans le sac` : npc.startsWith("l'objet ") ? ` sur ${npc}` : ` auprès de ${npc}`) : a.item ? ` : clic droit sur « ${itemFr(a.item)} » dans le sac` : ""}`,
      why: q?.level ? `Quête de niveau ${q.level}${q.d.nextQuestInChain ? `, qui ouvre « ${qInfo(q.d.nextQuestInChain)?.name || "la suite"} »` : ""}.` : null, note }; }
    case "turnin": {
      // pas encore terminée dans le journal (un objectif « en chemin » a été fermé avant d'être fini) : on la finit d'abord, là où
      // le guide la faisait faire, au lieu d'envoyer la rendre pour rien
      const lq = C.log.get(a.id), objs = Array.isArray(lq?.objectives) ? lq.objectives : [];
      const k = objs.findIndex((o) => o && o.need > 0 && o.have < o.need);
      if (lq && !lq.complete && k >= 0 && !turnedIn(C, a.id) && !C.s.skipped.has(`q:${a.id}`)) {
        const src = (G?.steps || []).flatMap((st) => st.actions).find((x) => x.t === "complete" && (x.id === a.id || x.quest === a.id) && (!x.oi || x.oi === k + 1 || x.obj === k + 1) && x.map != null && x.x != null);
        const sub = action({ ...(src || {}), t: "complete", id: a.id, obj: k + 1 }, C, who, G);
        const at = src ? atOf({ map: src.map, x: src.x, y: src.y }) : objectiveAt(a.id, k);
        return { ...sub, check: true, done: false, finish: true, quest: a.id, obj: k + 1, text: `Terminer d'abord : ${sub?.text || qn}`,
          why: `Rendu impossible tant que ${qn} n'est pas terminée.`, ...(at ? { at: { ...at, r: 30 } } : {}) };
      }
      return { check: true, done: turnedIn(C, a.id) || C.s.skipped.has(`q:${a.id}`), quest: a.id, text: `Rendre ${qn}${npc ? (npc.startsWith("l'objet ") ? ` sur ${npc}` : ` à ${npc}`) : ""}`, why: "L'XP et la récompense de la quête.", note }; }
    case "complete": {
      if (C.s.skipped.has(`q:${a.id}`)) return { check: true, done: true, text: "" };
      const lq = C.log.get(a.id), lo = Array.isArray(lq?.objectives) ? lq.objectives : [];
      // sans numéro d'objectif, la quête entière : tous comptent, le premier qui manque est montré
      const nObj = a.obj ? a.obj - 1 : Math.max(0, lo.findIndex((x) => x && !x.done)), o = lo[nObj];
      const done = turnedIn(C, a.id) || !!lq?.complete || !!o?.done;
      let objs = jparse(q?.objectives_fr) || [];
      if (!objs.length) objs = wowheadObjs(a.id);
      // texte venu du direct (« 3/10 » seul, sans nom) : pas un vrai texte, on prend celui de la base
      const realText = o?.text && !/^\s*\d+\s*\/\s*\d+\s*$/.test(o.text) && objText(o.text, o.need)?.trim() ? o.text : null;
      // sinon, l'objectif d'après la base du jeu (mob à tuer, objet à récupérer) : plus court que le texte de la quête
      const qo = qObjs(q?.d?.objectives), ql = [...(qo[0] || []).map((x) => ({ npc: [x[0]].flat()[0] })), ...(qo[1] || []).map(() => null), ...(qo[2] || []).map((x) => ({ item: [x[0]].flat()[0] }))];
      const fromDb = (() => { const e = ql[nObj]; if (!e) return null; if (e.npc) { const n = npcById(Number(e.npc)); return n && !/\bDNT\b|kill credit/i.test(n) ? `Tuer : ${n}` : null; /* PNJ technique du jeu : texte de la quête à la place */ } if (e.item) { const n = itemFr(e.item); return n ? `Récupérer : ${n}` : null; } return null; })();
      const base = realText ? (o.kill && !/^tuer?\b/i.test(realText) ? `Tuer : ${objText(realText, o.need)}` : objText(realText, o.need)) : fromDb || objs[nObj] || objs[0] || (a.pst === "kill" && a.target ? `Tuer ${a.count || ""} ${npcFr(a.target)}`.replace(/\s+/g, " ") : a.itemName ? `Récupérer ${a.count || 1} × ${a.item ? itemFr(a.item) : a.itemName}` : "Objectif");
      // objectif qui redit le nom de la quête (« Médaillon de la Lame ardente » / « Le médaillon de la Lame ardente ») : une seule fois
      const nrm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^(tuer?\s*:\s*)?(le|la|les|l'|un|une|des)\s+/, "").replace(/[^a-z0-9]+/g, " ").trim();
      const same = q?.name && nrm(base) && (nrm(q.name).includes(nrm(base)) || nrm(base).includes(nrm(q.name)));
      return { check: true, done, quest: a.id, obj: a.obj || null, text: same ? base : `${base} (${qn})`, progress: o && o.need ? { have: o.have, need: o.need } : null, why: `Objectif de ${qn}.`, note, kill: a.pst === "kill" || !!a.mobs };
    }
    case "xp": {
      if (a.skipstep || a.below) return null; // condition d'affichage (voir shown)
      if (a.plus && !a.xp) a = { ...a, xp: a.plus }; // ancien format
      const lv = Math.floor(a.level), xp = a.xp || (a.level % 1) || 0, max = XP_TO_LEVEL[lv] || 1e9;
      const frac = xp < 0 ? null : xp >= 1 ? xp / max : xp;
      const done = xpReached(C, { ...a, level: lv, xp }) === !a.reverse;
      return { check: true, done,
        text: xp < 0 ? `Monter jusqu'à ${-xp} XP du niveau ${lv}` : frac ? `Monter à ${Math.round(frac * 100)} % du niveau ${lv}` : `Monter au niveau ${lv}`,
        progress: frac ? { have: C.level === lv ? Math.round(C.xpFrac * 100) : C.level > lv ? 100 : 0, need: Math.round(frac * 100), unit: "%" } : { have: C.level, need: lv },
        why: "Le niveau qu'il faut pour la suite du guide, sans perdre de temps plus tard.", note };
    }
    case "money": {
      // montant voulu : celui de la note du guide pour la classe du joueur (ex. 10 pc pour un guerrier), sinon la valeur du code
      const byClass = (a.byClass || []).find((x) => applies(x.cond, C.me));
      const need = byClass ? byClass.copper : Math.round(a.gold * 10000);
      if (a.op === "<") return null; // condition (voir shown), pas un objectif
      const worth = C.money + C.junk;
      return { kind: "money", check: true, done: C.money >= need, ready: worth >= need,
        text: worth >= need ? `Butin suffisant (${money(worth)} avec l'argent) : le vendre pour obtenir ${money(need)}` : `Réunir ${money(need)} : argent + butin gris à revendre`,
        progress: worth >= need ? null : { have: money(worth), need: money(need) }, why: "Pour payer les sorts au maître de classe." };
    }
    case "collect": {
      const have = C.bagCount.get(a.item) || 0, need = a.count || 1;
      return { check: true, done: have >= need || (a.quest && turnedIn(C, a.quest)), text: `Récupérer ${need} × ${itemFr(a.item)}${gatherTxt(a.gather)}`,
        progress: { have, need }, note, gather: !!a.gather, collectItem: have < need ? a.item : null };
    }
    case "train": { const k = knowsSpell(C, a.spell); return { check: k, done: k, text: `Apprendre ${spellFr(a.spell)}${npc ? ` chez ${npc}` : ""}`, why: "Nouveau sort de classe." }; }
    case "trainer": {
      if (a.skillLine) {
        const v = skillOf(C, a), max = C.d.skills?.find((x) => Number(x.id) === Number(a.skillLine))?.max, nm = skillFr(a.skillLine) || a.skill;
        const known = v >= 0, done = a.rankMax ? known && (max || 0) >= a.rankMax : known;
        return { check: true, done, text: known ? `Apprendre le rang suivant de ${nm}${npc ? ` chez ${npc}` : ""}` : `Apprendre le métier ${nm}${npc ? ` chez ${npc}` : ""}`,
          why: known ? `Plafond de ${nm} porté à ${a.rankMax || "plus"} : sans ce rang, la compétence ne progresse plus.` : `Appris auprès du maître de ${nm} (quelques pièces).`, note };
      }
      // pas forcément le maître de classe : maître d'armes, instructeur d'équitation… (sous-titre du PNJ dans la base)
      const nid = a.npc || (who && idEn(who)) || (a.npcName && idEn(a.npcName));
      const sub = !a.class && nid ? one("SELECT subname FROM npc WHERE id = ?", nid)?.subname || "" : "";
      const wpn = /^Train (.+)$/i.exec(a.text || "")?.[1];
      if (/armes/i.test(sub) || (wpn && /sword|stave|dagger|bow|gun|mace|axe|polearm|thrown|fist|crossbow|wand/i.test(wpn)))
        return { check: false, done: false, text: `Apprendre à manier : ${wpn ? weaponFr(wpn) : "une nouvelle arme"}${npc ? ` chez ${npc}` : ""} (maître d'armes)`, why: "Pour utiliser les armes trouvées en route.", note };
      if (/quitation|monte|riding/i.test(sub)) return { check: false, done: false, text: `Apprendre la monte${npc ? ` chez ${npc}` : ""}`, why: "Monture : bien plus rapide pour la suite.", note };
      if (sub && !/maître des |entraîneu|trainer/i.test(sub) && !a.class) return { check: false, done: false, text: `Aller voir ${npc || "le maître"} (${sub})`, note };
      // liste du maître relevée par l'addon (à la dernière visite) : on sait s'il reste des sorts au niveau du joueur, et lesquels
      const ct = C.d.classTrainer;
      const portails = ct?.services?.every((x) => /^(Portail|Téléportation)/i.test(x.name || "")); // liste d'un maître des portails, enregistrée par un ancien addon
      if (ct?.services?.length && !portails && ct.services.every((x) => typeof x.cat === "string") && !(C.level > (ct.level || 0) && !ct.services.some((x) => x.cat === "unavailable"))) {
        const known = (x) => x.cat === "used" || C.spellNames.has(`${x.name}|${x.sub || ""}`);
        const now = (x) => (x.level != null ? x.level <= C.level : x.cat === "available");
        const pending = ct.services.filter((x) => now(x) && !known(x));
        if (!pending.length) return { check: true, done: true, text: `Aller voir le maître de classe${npc ? ` (${npc})` : ""}`, why: "Rien de nouveau à ce niveau : tous les sorts sont appris." };
        return { check: false, done: false, text: `Apprendre chez le maître de classe${npc ? ` (${npc})` : ""} : ${pending.slice(0, 4).map((x) => `${x.name}${x.sub ? ` (${x.sub})` : ""}`).join(", ")}${pending.length > 4 ? ` et ${pending.length - 4} autre${pending.length > 5 ? "s" : ""}` : ""}`,
          why: `${pending.length} sort${pending.length > 1 ? "s" : ""} de ce niveau pas encore appris.`, note };
      }
      return { check: false, done: false, text: `Aller voir le maître de classe${npc ? ` (${npc})` : ""} et apprendre les nouveaux sorts`, why: "Sorts du niveau.", note };
    }
    case "vendor": return { check: false, done: false, text: `Vendre les objets gris${npc ? ` à ${npc}` : ""}`, why: C.free <= 4 ? `Plus que ${C.free} places dans les sacs.` : "Pour payer les sorts au maître de classe.", vendor: true };
    case "buy": case "auction": {
      const have = C.bagCount.get(a.item) || 0, need = a.count || 1;
      const pr = have < need ? priceTxt(C, a.item, need - have) : null;
      return { check: true, done: have >= need, text: `${a.t === "auction" ? "Acheter à l'hôtel des ventes" : `Acheter${npc ? ` à ${npc}` : ""}`} ${need} × ${itemFr(a.item)}${pr ? ` (${a.t === "auction" ? pr.replace(/ à l'HV$/, "") : pr})` : ""}`, progress: { have, need }, note, optional: !!a.optional, buyItem: a.item,
        auctionItem: a.t === "auction" ? a.item : null, priceTxt: pr };
    }
    case "craft": {
      const tgt = C.s.settings.profTarget?.[G?.id];
      if (tgt && a.untilSkill > tgt) a = { ...a, untilSkill: tgt }; // l'objectif de métier s'arrête avant
      const have = C.bagCount.get(a.item) || 0, v = a.untilSkill ? skillOf(C, a) : null;
      const done = a.untilSkill ? (v ?? 0) >= a.untilSkill : have >= (a.count || 1);
      // coût des composants manquants (au moins cher entre marchand et HV)
      let cost = 0;
      const casts = a.casts || a.count || 1;
      for (const rg of a.reagents || []) {
        const miss = Math.max(0, rg.count * casts - (C.bagCount.get(rg.item) || 0));
        if (!miss) continue;
        try { const p = itemPrice(rg.item, { market: marketOf(C.d) }), sold = (jparse(one("SELECT data FROM item WHERE id = ?", rg.item)?.data)?.vendors || []).length > 0; const u = Math.min(sold && p.vendorBuy || Infinity, p.ah?.value || Infinity); if (isFinite(u)) cost += u * miss; } catch { /* sans prix */ }
      }
      return { check: true, done, text: `Fabriquer ${a.untilSkill ? `« ${itemFr(a.item)} » jusqu'à ${a.untilSkill} en ${skillFr(a.skillLine) || "métier"}` : `${a.count || 1} × ${itemFr(a.item)}`}${a.reagents?.length ? ` — composants : ${a.reagents.map((rg) => `${rg.count * casts} ${itemFr(rg.item)}`).join(", ")}` : ""}${cost ? ` (manque ≈ ${money(Math.round(cost))})` : ""}`,
        progress: a.untilSkill ? { have: v ?? 0, need: a.untilSkill } : { have, need: a.count || 1 }, reagents: a.reagents, note, craft: true };
    }
    case "learn": { const k = C.recipes.has(a.spell) || (a.makes && C.recipes.has(-a.makes)) || C.spells.has(a.spell);
      return { check: k, done: k, text: `Apprendre la recette ${spellFr(a.spell)}${npc ? ` chez ${npc}` : a.item ? ` (${itemFr(a.item)})` : ""}`, note }; }
    case "skill": {
      if (a.skipstep) return null; // « passe l'étape si » : condition (voir shown), pas un objectif
      const v = Math.max(0, skillOf(C, a)), nm = skillFr(a.skillLine || SKILL_ID[String(a.skill || "").toLowerCase()]) || a.skill;
      const ok = a.below ? v < a.value : v >= a.value;
      // le rang des métiers n'est relu qu'au /reload : l'étape attend (un /reload ou « Fait » la valide)
      return { check: true, done: ok, text: a.text && tr(a.text) !== a.text ? `${nm} : ${fill(a.text, G)}` : `Monter ${nm} à ${a.value}`, progress: { have: v, need: a.value }, note };
    }
    case "rep": { const r = C.reps.get(a.faction); return { check: true, done: !!r && r.reaction >= a.standing, text: `Atteindre « ${STANDING[a.standing] || a.standing} » avec ${factionFr(a.faction) || a.factionName}`, progress: r ? { have: STANDING[r.reaction], need: STANDING[a.standing] } : null, note }; }
    case "fp": { const has = a.node != null && C.taxi.has(a.node); return { check: has, done: has, // pas encore dans le relevé : validée en passant sur place
 text: `Découvrir le point de vol${npc ? ` (${npc})` : ""}`, why: "Retour possible ici en vol." }; }
    case "fly": return { check: false, done: false, text: `Prendre le vol pour ${taxiFr(a.dest, hordeOf(C), a.node) || "la destination"}${npc ? ` auprès de ${npc}` : ""}`, why: "Plus rapide qu'à pied." };
    case "home": { const loc = a.area ? areaFr(a.area) : a.location || a.place; return { check: !!loc && C.bind === loc, done: !!loc && C.bind === loc, text: `Lier la pierre de foyer${loc ? ` à ${loc}` : ""}${npc ? ` (${npc})` : ""}`, why: "Retour rapide pour la suite." }; }
    case "hs": return { check: false, done: false, text: "Utiliser la pierre de foyer", hs: true };
    case "deathskip": return { check: false, done: false, text: "Raccourci : se laisser mourir et ressusciter à l'esprit gardien", why: "Plus rapide que de marcher jusque-là (pas de perte d'objet, juste un peu de durabilité)." };
    case "use": if (a.item === 6948) return null;
      if (a.id && (turnedIn(C, a.id) || C.log.get(a.id)?.complete || (a.obj && C.log.get(a.id)?.objectives?.[a.obj - 1]?.done))) return { check: true, done: true, text: "" }; // l'objectif lié est atteint : le jeu le confirme
      const lo = a.id && a.obj ? C.log.get(a.id)?.objectives?.[a.obj - 1] : null; // objectif lisible dans le journal : c'est LUI qui valide, pas le passage sur place
      return { check: !!lo, done: false, progress: lo?.need ? { have: lo.have, need: lo.need } : null, text: `Utiliser ${itemFr(a.item, a.itemName || bracket(a.text))}${a.id ? ` (${qn})` : ""}`, note };
    case "talk": return { check: false, done: false, text: `Parler à ${npc || "le PNJ"}${a.id ? ` (${qn})` : ""}`, note };
    case "interact": if (a.id && (turnedIn(C, a.id) || C.log.get(a.id)?.complete || (a.obj && C.log.get(a.id)?.objectives?.[a.obj - 1]?.done))) return { check: true, done: true, text: "" };
      { const lo = a.id && a.obj ? C.log.get(a.id)?.objectives?.[a.obj - 1] : null; // objectif lisible : il valide, pas le passage
        return { check: !!lo, done: false, progress: lo?.need ? { have: lo.have, need: lo.need } : null, text: `Cliquer sur ${(a.object && objFr(a.object)) || a.objName || "l'objet"}${a.id ? ` (${qn})` : ""}`, note }; }
    case "goto": { const t = a.text ? simpleFr(a.text, G) : null; /* jamais une consigne restée en anglais */ return { travel: true, check: false, done: false, text: !t ? "Aller à l'endroit indiqué sur la carte" : /^[A-ZÀ-Ý][^.:]{0,40}$/.test(t) && !/\s(to|the|and|à|la|le)\s/i.test(t) ? `Aller à : ${t}${a.candidates?.length ? " (le plus proche)" : ""}` : t, note }; }
    case "explore": return { check: false, done: false, text: `Explorer ${fill(a.text, G) || "la zone"}`, note };
    case "enter": return { check: false, done: false, text: `Entrer dans ${a.area ? areaFr(a.area) || a.location : a.location}`, note };
    case "zone": { const inZ = C.mapID != null && (a.zones || []).includes(C.mapID); return { travel: true, check: inZ, done: inZ, text: `Aller en ${uimapFr(a.zones?.[0]) || a.zoneName}` }; }
    case "subzone": { const nm = areaFr(a.area), inZ = !!nm && C.subzone === nm; return { travel: true, check: inZ, done: inZ, text: `Aller à ${nm || "l'endroit indiqué"}` }; }
    case "equip": { const on = [...C.equip.values()].includes(a.item); return { check: on, done: on, text: `Équiper ${itemFr(a.item)}`, note }; }
    case "killfor": return { info: true, kind: "mob", free: true, text: `Tuer : ${a.target ? npcFr(a.target) : "les monstres indiqués"}${a.count ? ` (${a.count})` : ""}`, note };
    case "destroy": return { check: true, done: !(C.bagCount.get(a.item) > 0), text: `Détruire ${itemFr(a.item)} (inutile)` };
    case "bankdeposit": return { check: false, done: false, text: `Déposer à la banque : ${(a.items || []).filter((x) => x > 100).map((x) => itemFr(x)).join(", ") || "les objets indiqués"}` };
    case "bankwithdraw": return { check: false, done: false, text: `Retirer de la banque : ${(a.items || []).map(itemFr).join(", ")}` };
    case "stable": return { check: false, done: false, text: "Mettre le familier à l'écurie" };
    case "abandon": return { check: true, done: !C.log.has(a.id), text: `Abandonner ${qn}`, why: "Elle ne vaut pas le détour." };
    case "cast": return { check: false, done: false, text: `Lancer ${spellFr(a.spell)}` };
    case "buff": return { info: true, text: `Garder ${spellFr(a.spell)} actif` };
    case "spec": return { check: C.spells.has(a.spell), done: C.spells.has(a.spell), text: `Choisir la spécialisation ${spellFr(a.spell)}${npc ? ` chez ${npc}` : ""}`, note };
    case "task": return { check: false, done: false, text: fill(a.text, G) || "Tâche", note, optional: !!a.optional };
    case "way": return { info: true, text: fill(a.text, G) || "Au choix", note };
    case "timer": return { info: true, text: `Attendre ${a.secs ? `${a.secs} s` : "un instant"}${a.text ? ` : ${a.text}` : ""}` };
    case "group": return { info: true, text: `Quête de groupe${a.size ? ` (${a.size} joueurs conseillés)` : ""}` };
    case "mob": return { info: true, kind: "mob", text: `Tuer : ${npcFr(a.name)}` };
    default: return null;
  }
}
const targetOf = (st, C) => {
  const gs = st.gotos.filter((g) => applies(g.cond, C.me) && g.X != null);
  const g = [...gs].reverse().find((x) => !x.pass) || gs[gs.length - 1];
  return g ? { uimap: g.map, cont: g.cont ?? contOf(g.map), X: g.X, Y: g.Y, r: g.r || 8 } : null;
};
const tgOfAt = (at) => ({ uimap: at.map, cont: at.cont, X: at.X, Y: at.Y, r: at.r || 8, z: at.z });
const hordeOf = (C) => (C.me.faction ? C.me.faction === "Horde" : null); // villes ennemies évitées
const wdist = (a, b) => (a && b && a.cont === b.cont ? Math.hypot(a.X - b.X, a.Y - b.Y) : Infinity);
const posWorld = (pos) => (pos ? { cont: pos.cont, X: (32 - pos.by) * 533.33333, Y: (32 - pos.bx) * 533.33333 } : null);

// Une quête plus loin dans le guide demande de tuer ces monstres et n'est pas encore prise : étape qui la donne
// id : guide suivi. Étape de la quête marquée faite ou passée par le joueur : elle n'est plus proposée.
function questFirst(G, C, from, mobs, id) {
  for (let j = from + 1; j < Math.min(G.steps.length, from + 40); j++) {
    const st = G.steps[j];
    if (shown(st, C, G) !== true) continue;
    const acts = st.actions.filter((a) => applies(a.cond, C.me));
    if (!acts.some((a) => a.t === "mob" && mobs.has(a.name))) continue;
    const q = acts.find((a) => a.t === "complete" && !C.log.has(a.id) && !turnedIn(C, a.id) && !C.s.skipped.has(`q:${a.id}`));
    if (!q) continue;
    for (let k = from + 1; k < j; k++) {
      const s2 = G.steps[k];
      if (shown(s2, C, G) === true && s2.actions.some((a) => a.t === "accept" && a.id === q.id && applies(a.cond, C.me))) return C.s.completed.has(`${id}:${k}`) || C.s.skipped.has(`${id}:${k}`) ? null : { k, quest: q.id, mobs };
    }
  }
  return null;
}
// Quête du journal qui compte ces monstres (étape plus loin : « tue X » + objectif de la quête) : nom et progression
function questCounting(G, C, from, mobs) {
  for (let j = from + 1; j < Math.min(G.steps.length, from + 40); j++) {
    const acts = G.steps[j].actions.filter((a) => applies(a.cond, C.me));
    if (!acts.some((a) => a.t === "mob" && mobs.has(a.name))) continue;
    const q = acts.find((a) => a.t === "complete" && C.log.has(a.id));
    if (!q) continue;
    const lq = C.log.get(q.id), o = lq?.objectives?.[(q.obj || 1) - 1];
    let turnTg = null;
    for (let k = j; k < G.steps.length && !turnTg; k++) if (G.steps[k].actions.some((a) => a.t === "turnin" && a.id === q.id && applies(a.cond, C.me))) turnTg = targetOf(G.steps[k], C);
    return { id: q.id, name: qInfo(q.id)?.name || `quête ${q.id}`, progress: o && o.need ? { have: o.have, need: o.need } : null, complete: !!lq?.complete || !!o?.done, turnTg };
  }
  return null;
}
// guide suivant pour ce perso (« #next a;b << Orc Hunter/… ») : le premier qui existe et qui vaut pour lui
function nextFor(G, C) {
  const ent = catalog().find((g) => g.id === G.id);
  for (const n of ent?.next || []) {
    if (!applies(n.cond, C.me)) continue;
    for (const id of n.ids || []) if (id && guideFits(catalog().find((g) => g.id === id), C)) return id;
  }
  return null;
}
// un guide vaut-il pour ce perso ? (faction, race, classe, condition du guide)
function guideFits(g, C, loose = false) {
  if (!g) return false;
  if (g.faction && C.me.faction && g.faction !== C.me.faction) return false;
  if (g.src === "rxp" || g.src === "bigitools") { if (g.cond && !applies(g.cond, C.me)) return false; if (g.group?.length && !g.group.some((x) => applies(x.cond, C.me))) return false; }
  if (g.src === "polestar") {
    if (!loose && g.races?.length && !g.races.includes(C.me.race) && !(C.me.race === "Scourge" && g.races.includes("Undead"))) return false; // loose : zones de départ des autres races aussi
    if (g.classes?.length && !g.classes.includes(C.me.CLASS)) return false;
  }
  return true;
}

// ---------------------------------------------------------------- état du guide
// pos : { cont, bx, by } (blocs du continent, envoyés par l'app d'après la position en direct) ; live : { level, money, xpFrac, mapID, subzone }
// passage sur un lieu : « here » en arrivant (heure notée), « left » en repartant SI le joueur est resté au moins DWELL (une interaction : maître, vendeur,
// quête) ; reparti plus tôt = simple passage, la visite est oubliée. Pour les tests, « now » peut être fourni.
const DWELL = 5000; // l'app observe toutes les ~4 s : au moins deux observations espacées sur place
function visit(V, k, d, r, now, vol) { // vol : l'étape est de prendre un vol d'ici, s'en éloigner plus vite qu'une monture suffit
  const v = V.get(k);
  if (v === "left") return;
  if (d < r) { if (!V.has(k + "^")) V.set(k + "^", now); V.set(k + "~", now); V.set(k, "here"); } // « ^ » première, « ~ » dernière observation sur place
  else if (v === "here" && d > 30) {
    // présence = temps OBSERVÉ sur place (pas l'intervalle jusqu'à l'observation suivante, qui peut venir bien plus tard)
    const depuis = (now - (V.get(k + "~") || 0)) / 1000;
    if (vol && d < 100 && depuis < 6) return; // décollage : trop tôt pour juger la vitesse
    if ((V.get(k + "~") || 0) - (V.get(k + "^") || 0) >= DWELL || (vol && d < 1e5 && (d - r) / Math.max(1, depuis) > 20)) V.set(k, "left");
    else { V.delete(k); V.delete(k + "^"); V.delete(k + "~"); }
  }
}
// détour vers les monstres de l'étape précédente : la destination porte leur nom, pas celui du PNJ de l'étape
const huntName = (G, f) => [...new Set(G.steps[f.i].actions.filter((a) => a.t === "mob").map((a) => npcFr(a.name)))].join(", ");
export async function guideState({ key, guide: id, pos, live, noRoute = false, now = Date.now(), _depth = 0, trace = null }) {
  const C = charState(key, live);
  if (trace) { trace.C = C; trace.left = new Set(); } // plan envoyé au jeu (guideplan.js) : étapes passées sans être enregistrées
  id ||= C.s.current;
  if (!id) return { none: true, text: "Aucun guide en cours : en choisir un dans l'onglet Guide." };
  if (id !== C.s.current) { C.s.current = id; save(key, C.s); }
  const G = guide(id);
  // métier avec un objectif : atteint -> fini ; sinon l'étape « Achats » passe avant tout le reste
  const pTarget = C.s.settings.profTarget?.[id];
  if (pTarget && isCraftGuide(G) && skillOf(C, { skillLine: profLineOf(G) }) >= pTarget)
    return { guideId: id, guide: titleOf(G), src: G.src, finished: true, text: `Objectif atteint : ${skillFr(profLineOf(G))} ${pTarget}. Pour aller plus loin, relancer le guide avec un nouvel objectif.` };
  if (pTarget) { const sh = await shopStep({ key, C, G, pos, here: posWorld(pos), noRoute }); if (sh) return sh; }
  const done = [], view = [];
  let side = [], jumpTo = null;
  const missingQ = []; // [étape, quête] : étapes cachées parce que la quête n'est pas dans le journal
  const leftBehind = []; // quêtes à prendre laissées en route (le joueur est déjà plus loin) : dites, pas enregistrées
  const notYetQ = new Set(); // quêtes à prendre pas encore disponibles (niveau, quête préalable) : dites, pas enregistrées
  const here = posWorld(pos);
  // guide déjà entamé (au moins 3 de ses quêtes prises ou rendues : une quête isolée venue d'ailleurs ne suffit pas) :
  // - avant la PREMIÈRE étape où le joueur a pris ou rendu une quête : les quêtes à prendre que le joueur n'a pas prises sont « laissées en route » ;
  // - avant la DERNIÈRE : une étape sans quête (trajet, pierre de foyer, point de vol…), ou dont les quêtes sont déjà faites, est derrière
  //   le joueur. Le jeu ne peut pas confirmer un point de vol découvert ou un trajet : sans cette règle, le guide bloque dessus.
  // Les quêtes pas encore faites entre les deux restent proposées (un relais que le joueur a sauté reste à faire). Rien d'enregistré.
  const [engagedFrom, engagedTo] = (() => {
    // point de reprise : la quête faite (prise ou rendue) la plus loin dans le guide qui a au moins une autre quête faite parmi les
    // 20 quêtes du guide qui la précèdent. Les joueurs sautent des quêtes : on ne demande pas d'avoir tout fait, seulement une
    // vraie progression. Une quête isolée venue d'un autre guide (guides qui se chevauchent) ne déplace donc rien.
    const keys = [], all = new Set();
    let first = -1, last = -1;
    G.steps.forEach((st, i) => {
      if (!condAll(st.cond, C.me)) return;
      for (const a of st.actions) {
        if (!a.id || (a.t !== "accept" && a.t !== "turnin") || !applies(a.cond, C.me)) continue;
        const k = `${a.t}${a.id}`;
        if (all.has(k)) continue;
        all.add(k);
        keys.push({ i, ok: (a.t === "accept" && (C.log.has(a.id) || turnedIn(C, a.id))) || (a.t === "turnin" && turnedIn(C, a.id)) });
      }
    });
    keys.forEach((k, j) => {
      if (!k.ok) return;
      if (first < 0 && keys.some((x, m) => m !== j && x.ok && x.i !== k.i && Math.abs(m - j) <= 20)) first = k.i;
      // une autre quête faite parmi les 20 d'avant, à une AUTRE étape : un paquet de quêtes prises ailleurs, toutes à la même étape du
      // guide, ne fait pas une progression (trouvé par le contrôle : Gorge des Vents brûlants, 3 quêtes de l'étape 67 en poche)
      if (keys.slice(Math.max(0, j - 20), j).some((x) => x.ok && x.i !== k.i)) last = Math.max(last, k.i);
    });
    const n = keys.filter((k) => k.ok).length;
    if (last < 0) return [-1, -1];
    // une vraie progression : au moins 15 % des quêtes du guide jusque-là sont faites (réglé sur les 578 guides : aucune perte de couverture). Quelques quêtes faites en avance (ailleurs,
    // dans le désordre) ne font pas sauter tout ce qui précède (contrôle : mage 36-60, 14 quêtes de la fin -> 250 étapes sautées).
    const upto = keys.filter((k) => k.i <= last);
    if (upto.filter((k) => k.ok).length / upto.length < 0.15) return [-1, -1];
    // seulement en REPRISE, c'est-à-dire quand le guide n'a pas suivi la progression du joueur : il n'a rien validé depuis la première quête
    // de ce guide (le joueur l'a faite sans lui, ou ailleurs). En le suivant normalement, chaque étape faite est enregistrée : la règle ne
    // joue pas (elle sauterait des trajets ou maîtres de classe pas encore faits).
    let doneMax = -1;
    for (const k of [...C.s.completed, ...C.s.skipped]) { const [g, x] = k.split(":"); if (g === id && Number(x) > doneMax) doneMax = Number(x); }
    // (pas de « retard de N étapes » : les guides relistent souvent plus loin une quête déjà prise, ce qui déclenchait la règle en
    // jeu normal et faisait sauter « Monte au niveau 40 » : joueur sous-niveau ensuite. Trouvé par le contrôle de couverture.)
    return doneMax < first ? [first, last] : [-1, -1];
  })();
  // progression enregistrée la plus loin dans ce guide : une étape sans quête à faire (vol, pierre de foyer, point de vol, maître…)
  // derrière elle ne revient jamais. Les quêtes oubliées derrière le joueur restent proposées.
  let progressMax = -1;
  for (const k of [...C.s.completed, ...C.s.skipped]) { const [g, x] = k.split(":"); if (g === id && Number(x) > progressMax) progressMax = Number(x); }
  const behindTo = Math.max(engagedTo, progressMax); if (trace) trace.behindTo = behindTo;
  // étape « en même temps que… jusqu'à X » : derrière le joueur seulement une fois X passée
  const limite = (st, i) => { const cw = tag(st, "completewith", C.me); if (!cw || cw === "next") return i; const j = G.steps.findIndex((x, n) => n > i && labelOf(x, C) === cw); return j < 0 ? i : j; };
  C.behindDone = new Set(); // étapes passées parce que derrière le joueur (pour les repères Polestar « une fois X fait »)
  // en reprise, une action de quête est « dépassée » si : prendre -> quête prise ou rendue ; rendre -> rendue ; objectif -> quête
  // terminée ou rendue, ou JAMAIS PRISE (le moteur l'ignore déjà en temps normal). « Utilise / clique » sans objectif précis :
  // l'objet qui donne la quête (fait si la quête est prise). La quête est dans a.id, ou a.quest pour « ramasse pour la quête ».
  const qidOf = (a) => a.id || a.quest;
  // quête pas dans le journal : « dépassée » seulement si le guide l'a fait prendre plus tôt (le joueur l'a sautée). Sinon
  // (répétable, quête lancée par un objet, à prendre plus loin) elle reste à faire.
  const skippedQ = (id, i) => (firstAccept(G).get(id) ?? Infinity) < i;
  const questDone = (a, i) => {
    const id = qidOf(a), q = C.log.get(id);
    if (a.t === "accept" || ((a.t === "use" || a.t === "interact") && !a.obj)) return !!q || turnedIn(C, id);
    if (a.t === "turnin") return turnedIn(C, id) || (!q && skippedQ(id, i));
    // objet à ramasser déjà dans les sacs, ou objectif précis déjà rempli
    if (a.t === "collect" && a.item && (C.bagCount.get(a.item) || 0) >= (a.count || 1)) return true;
    if (a.obj && q?.objectives?.[a.obj - 1]?.done) return true;
    if (!q) return turnedIn(C, id) || skippedQ(id, i);
    return turnedIn(C, id) || !!q.complete || (Array.isArray(q.objectives) && q.objectives.length > 0 && q.objectives.every((o) => o?.done));
  };
  for (let i = 0; i < G.steps.length; i++) {
    const st = G.steps[i];
    st.i = i;
    // saut Polestar en cours : on va au repère (même une étape vide)
    if (jumpTo) { if (st.label !== jumpTo) continue; jumpTo = null; }
    const hasSkip = !!st.ps?.skipto?.length;
    if (!st.actions.length && !st.gotos.length && !hasSkip) continue; // étape vide (simple repère du guide)
    if (st.emptied) continue; // vidée par le correcteur (ses quêtes ont été déplacées plus loin) : rien à y faire
    if (C.s.completed.has(`${id}:${i}`)) { if (condAll(st.cond, C.me)) done.push(i); continue; }
    const sh = shown(st, C, G);
    if (sh === "skip") { done.push(i); complete(key, C.s, `${id}:${i}`); C.s.lastWhy = { step: i, why: "condition du guide remplie (ex. déjà dans la zone, ou niveau / argent suffisant)" }; continue; }
    if (!sh) continue;
    if (i < engagedTo || limite(st, i) < behindTo) {
      const qa = st.actions.filter((a) => qidOf(a) && ["accept", "complete", "turnin", "collect", "use", "interact"].includes(a.t) && applies(a.cond, C.me));
      // ce que le jeu peut vérifier (niveau, métier, argent, réputation, objets, recette…) et qui n'est pas rempli : jamais sauté
      const unmet = st.actions.some((a) => CHECKED.has(a.t) && !qidOf(a) && applies(a.cond, C.me) && !a.skipstep && !a.below && (() => { try { const r = action(a, C, null, G); return r && r.check && !r.done; } catch { return false; } })());
      if (!unmet && qa.every((a) => questDone(a, i))) { done.push(i); C.behindDone.add(i); continue; } // sans quête (trajet, foyer, point de vol…) ou quêtes faites : derrière le joueur
      if (i < engagedFrom && qa.every((a) => a.t === "accept")) {
        const pend = qa.filter((a) => !C.log.has(a.id) && !turnedIn(C, a.id));
        for (const a of pend) leftBehind.push({ text: `« ${qInfo(a.id)?.name || a.title || `quête ${a.id}`} »`, where: (() => { try { return a.at ? placeOf({ ...a.at, uimap: Number(a.at.map) || undefined })?.zone : null; } catch { return null; } })() });
        if (pend.length && trace) trace.left.add(i);
        if (pend.length) continue; // pas validée : elle revient si le joueur recommence le guide plus tôt
      }
    }
    // « skipto » : seulement pour une étape qui vaut pour le joueur (vérifié juste au-dessus), condition connue et vraie, repère PLUS LOIN
    if (hasSkip) for (const sk of st.ps.skipto) {
      const r = sk.when ? psWhen(sk.when, C, G) : true;
      if (r === null || (sk.when && r === !!sk.when.neg)) continue;
      if (G.steps.some((x, j) => j > i && x.label === sk.to)) { jumpTo = sk.to; break; }
    }
    if (jumpTo) continue;
    if (!st.actions.length && !st.gotos.length) continue;
    const who = st.actions.find((a) => (a.t === "target") && applies(a.cond, C.me))?.name;
    let raw = st.actions.filter((a) => applies(a.cond, C.me));
    // farmer ou acheter : l'étape propose les deux pour le même objet (Polestar : « collect » + « auction ») -> le choix (réglage du guide)
    // sans choix : l'HV si son prix est connu (rapide), sinon le farm. Toujours UNE seule option active : sinon la cible (et la carte)
    // basculerait entre le spot de farm et le commissaire-priseur à chaque pas.
    { const both = new Set(raw.filter((a) => a.t === "auction" && raw.some((b) => b.t === "collect" && b.item === a.item)).map((a) => a.item));
      if (both.size) { const ch = C.s.settings.reagents || ([...both].some((it) => itemPrice(it, { market: marketOf(C.d) })?.ah?.value) ? "hv" : "farm");
        raw = raw.filter((a) => !(both.has(a.item) && (ch === "hv" ? a.t === "collect" : a.t === "auction"))); } }
    const accepts = new Set(raw.filter((a) => a.t === "accept").map((a) => a.id));
    // quête ni dans le journal ni rendue (pas prise : objet de départ absent, prérequis manquant, sautée) : ses objectifs (tuer, ramasser,
    // utiliser, cliquer) et son rendu ne comptent pas
    // faire / rendre : comme toujours. Ramasser / utiliser / cliquer pour une quête : seulement si le guide l'a fait prendre PLUS TÔT
    // (le joueur l'a sautée) ; sinon on ramasse souvent AVANT de prendre la quête (réputations, objets qui lancent la quête) : on garde.
    const absent = (a) => a.id && !accepts.has(a.id) && !C.log.has(a.id) && !turnedIn(C, a.id)
      && ((a.t === "complete" || a.t === "turnin")
        // utiliser / cliquer pour un OBJECTIF précis d'une quête que le joueur n'a pas : sans objet (« Utilise Le Preneur d'images FX »)
        || ((a.t === "use" || a.t === "interact") && a.obj)
        || (["use", "interact", "collect"].includes(a.t) && (firstAccept(G).get(a.id) ?? Infinity) < i));
    // « utilise / clique » sans quête précisée, dans une étape dont toutes les quêtes manquent : il sert à ces quêtes-là
    const stepQ = raw.filter((a) => a.id && ["accept", "complete", "turnin", "use", "interact", "collect"].includes(a.t));
    const orphan = stepQ.length && stepQ.every(absent) ? stepQ[0].id : null;
    const objDone = (x) => { const q = C.log.get(x.id); return turnedIn(C, x.id) || !!q?.complete || (x.obj ? !!q?.objectives?.[x.obj - 1]?.done : false); };
    const stepQObj = stepQ.filter((x) => x.t !== "accept");
    const stepQDone = stepQObj.length > 0 && stepQObj.every((x) => objDone(x) || absent(x)) && !stepQObj.every(absent);
    const acts = raw.map((a, ai) => {
      if (absent(a)) return { check: true, done: true, missing: a.id, explicit: !!a.skipIfMissing, text: "" };
      if (orphan && !a.id && (a.t === "use" || a.t === "interact")) return { check: true, done: true, missing: orphan, text: "" };
      // objet qui lance une des quêtes de l'étape (base du jeu : startedBy, objets), quête déjà prise ou rendue : il a servi
      if (a.t === "use" && !a.id && a.item && stepQ.some((x) => (C.log.has(x.id) || turnedIn(C, x.id)) && startItems(x.id).includes(Number(a.item)))) return { check: true, done: true, text: "" };
      // « utilise » sans quête précisée, dans une étape dont toutes les quêtes sont faites (objectifs remplis, rendues) : il a servi
      // (sinon il restait seul à l'écran, par exemple « Utilise Torche de vindicte » une fois les 4 objectifs de la quête remplis)
      if ((a.t === "use" || a.t === "interact") && !a.id && stepQDone) return { check: true, done: true, text: "" };
      // métier avec objectif (composants achetés d'avance) : un craft se valide par la compétence de son palier, pas par le stock en sac
      const pt = C.s.settings.profTarget?.[id], sc = pt && st.section ? G.sections?.[st.section - 1] : null;
      if (a.t === "craft" && pt && sc && !a.untilSkill && a.skillLine) a = { ...a, untilSkill: Math.min(sc.to, pt) };
      const r = action(a, C, who, G);
      if (!r) return r;
      const cand = a.candidates?.length && !r.finish ? pickCandidate(a, C, here, `${id}:${i}#${ai}=c`) : null;
      if (cand) {
        const c = cand.c;
        const extra = c.poly ? { loop: { map: c.map, cont: cand.at.cont, pts: c.poly.split(";").map((xy) => { const [x, y] = xy.split(",").map(Number); const w = atOf({ map: c.map, x, y }); return w ? worldToBlock(w.X, w.Y) : null; }).filter(Boolean) },
          loopInfo: [c.area && `zone : ${(c.areaId && areaFr(c.areaId)) || signFr(c.area) || c.area}`, c.count && `${c.count} nœuds`, c.lap && `boucle ≈ ${Math.round(c.lap / 60)} min`, c.gain && `≈ ${c.gain} points/boucle`].filter(Boolean).join(", ") } : {};
        const name = c.npc ? npcById(c.npc) || c.npcName : null;
        return { ...r, act: a.t, at: { ...cand.at, r: 10 }, ...extra, text: name && !r.text.includes(name) && /^(Acheter|Apprendre|Aller voir)/.test(r.text) ? `${r.text} (${name})` : r.text };
      }
      if (r.finish) return { ...r, act: "complete" }; // objectif à finir avant le rendu : traité comme un objectif (cible, zone de chasse)
      return a.at ? { ...r, at: a.z != null ? { ...a.at, z: a.z } : a.at, act: a.t } : { ...r, act: a.t };
    }).filter(Boolean);
    // quête de cette étape pas encore disponible : ses objectifs et son rendu, dans la même étape, ne sont pas demandés non plus
    { const ny = new Set(acts.filter((a) => a.notYet || a.closed).map((a) => a.missing));
      if (ny.size) for (const a of acts) if (!a.notYet && !a.closed && ny.has(a.quest) && (a.act === "complete" || a.act === "turnin")) { a.done = true; a.check = true; a.text = ""; a.missing = a.quest; a.nyDep = true; } }
    // quête pas dans le journal (pas prise, ou journal pas encore à jour) : étape cachée, PAS enregistrée faite (elle revient si la quête
    // apparaît) ; seul le guide peut dire « passe si absente » pour de bon (identifiant négatif de RestedXP)
    // quête sans donneur connu mais l'étape fait utiliser un objet : c'est l'objet qui la donne
    { const useIt = raw.find((a) => a.t === "use" && a.item && a.item !== 6948);
      if (useIt) for (const a of acts) if (a.quest && /^Prendre « [^»]+»$/.test(a.text || "")) a.text += ` : clic droit sur « ${itemFr(useIt.item)} » dans le sac`; }
    if (acts.length && acts.every((a) => a.missing || a.info) && acts.some((a) => a.missing)) {
      if (acts.every((a) => !a.missing || a.explicit)) { done.push(i); complete(key, C.s, `${id}:${i}`); }
      else for (const a of acts) if (a.notYet) notYetQ.add(a.notYet); else if (a.missing && !a.explicit && !a.closed && !a.nyDep) missingQ.push([i, a.missing]); // dit au joueur, sous l'étape
      continue;
    }
    for (const a of acts) if (a.notYet) notYetQ.add(a.notYet);
    const stepLater = acts.filter((a) => a.notYet && a.missing).map((a) => a.missing); // si l'étape se valide : à reprendre plus tard
    for (let k = acts.length - 1; k >= 0; k--) if (acts[k].text === "") acts.splice(k, 1);
    const checkable = acts.filter((a) => !a.info && a.check);
    // vendeur : inutile si les sacs ont de la place et que l'argent demandé est déjà là
    const vendorOnly = acts.some((a) => a.vendor) && !acts.some((a) => !a.info && !a.vendor && !a.done);
    const vendorSkip = vendorOnly && C.free > 4;
    // objectifs qui ont leur propre lieu (Polestar) et que le jeu ne confirme pas : passé sur place puis reparti = fait, objectif par objectif
    if (pos) acts.forEach((a, k) => {
      if (!a.at || a.check || a.info || a.done) return;
      const vk = `${id}:${i}#${k}`, [abx, aby] = worldToBlock(a.at.X, a.at.Y);
      visit(C.s.visited, vk, a.at.cont === pos.cont ? Math.hypot(pos.bx - abx, pos.by - aby) * 533.33 : Infinity, Math.max(12, a.at.r || 10), now, a.act === "fly");
      if (C.s.visited.get(vk) === "left") a.done = true;
    });
    // cible : l'objectif pas fini le plus proche (guides Polestar : un lieu par objectif), sinon le point de l'étape
    const open = acts.filter((a) => a.at && !a.done && !a.info);
    let tg = targetOf(st, C);
    // les quêtes d'abord (prendre, faire, rendre) : le point de vol, la pierre de foyer ou le marchand d'une même étape passent après,
    // même s'ils sont plus près (sinon la carte envoie au maître de vol alors que le donneur de quête est à côté)
    const QUESTY = new Set(["accept", "turnin", "complete", "collect"]);
    const prio = (a) => (QUESTY.has(a.act) ? 0 : 1);
    if (open.length) tg = tgOfAt((here ? open.sort((a, b) => prio(a) - prio(b) || wdist(here, a.at) - wdist(here, b.at)) : open.sort((a, b) => prio(a) - prio(b)))[0].at);
    else if (!tg) { const any = acts.find((a) => a.at); if (any) tg = tgOfAt(any.at); }
    // passé sur place puis reparti : étape sans contrôle possible (vendeur, maître de classe…) faite
    const key2 = `${id}:${i}`;
    if (tg && pos) visit(C.s.visited, key2, tg.cont === pos.cont ? Math.hypot(pos.bx - worldToBlock(tg.X, tg.Y)[0], pos.by - worldToBlock(tg.X, tg.Y)[1]) * 533.33 : Infinity, Math.max(10, tg.r), now, acts.some((a) => a.act === "fly"));
    const pureGoto = !acts.some((a) => !a.info && !a.travel);
    // pierre de foyer sans lieu dans le guide : celui de l'étape (zone de l'aubergiste)
    if (tg) for (const a of acts) if (a.text?.startsWith("Lier la pierre de foyer (") || a.text === "Lier la pierre de foyer") { const z = placeOf(tg); if (z) a.text = a.text.replace("Lier la pierre de foyer", `Lier la pierre de foyer à ${z.zone}`); }
    let foyer = false;
    // sans point sur la carte (pierre de foyer, mort volontaire, vol…) : faite quand le joueur a bougé loin de là où elle a été montrée
    if (!tg && pos) {
      const w = posWorld(pos), at = C.s.visited.get(key2 + "@");
      if (!at) C.s.visited.set(key2 + "@", w);
      else {
        // pierre de foyer : s'écarter de quelques pas pour l'utiliser ne la valide pas, il faut un bond (ou être allé vraiment ailleurs)
        const hs = acts.some((a) => a.hs), av = C.s.visited.get(key2 + "@p"), bond = !hs || (av && wdist(av.w, w) > 150 && wdist(av.w, w) / Math.max(1, (now - av.t) / 1000) > 40);
        if (hs) C.s.visited.set(key2 + "@p", { w, t: now });
        if (wdist(at, w) > (bond || (C.bind && C.bind === C.subzone) ? 150 : 800)) { C.s.visited.set(key2, "left"); foyer = hs && bond; }
      }
    }
    const left = C.s.visited.get(key2) === "left", hereNow = C.s.visited.has(key2) || C.s.visited.has(key2 + "^");
    // « .money >X » atteint : RestedXP termine toute l'étape (functions.lua : step.completed = true) ; la vente n'en est que le moyen
    const moneyDone = acts.some((a) => a.kind === "money" && a.ready !== undefined && a.done);
    // fait = chaque objectif contrôlable rempli ; chaque objectif non contrôlable : son lieu visité (Polestar) ou l'étape quittée (RestedXP)
    const nonCheck = acts.filter((a) => !a.info && !a.check && !a.optional);
    const allDone = moneyDone || (pureGoto ? (hereNow || !tg)
      : checkable.every((a) => a.done) && nonCheck.every((a) => a.done || (a.travel && hereNow) || (!a.at && left)));
    if (allDone || vendorSkip) {
      const first = acts.find((a) => !a.info && a.text)?.text || null;
      C.s.lastWhy = { step: i, text: first, why: vendorSkip ? "vendeur inutile : les sacs ont de la place"
        : moneyDone ? "la somme demandée est atteinte"
        : pureGoto ? "arrivé sur place"
        : nonCheck.length && !checkable.length ? "passage sur place puis départ (le jeu ne peut pas le confirmer)"
        : nonCheck.length ? "objectifs confirmés par le jeu, puis départ"
        : "le jeu l'a confirmé (journal, sacs, niveau…)" };
      for (const a of raw) if (a.t === "abandon" && a.id) { C.s.wasDone.delete(a.id); C.s.gone.delete(a.id); } // abandonnée, pas rendue
      for (const qid of stepLater) C.s.deferred.add(qid);
      done.push(i); complete(key, C.s, key2);
      if (foyer) { C.s.hsAt = Date.now(); save(key, C.s); }
      // « en même temps que » : fini avec la suivante (next) ou avec l'étape du repère nommé ; les autres continuent
      const lab = labelOf(st, C);
      side = side.filter((sd) => { if (sd.until === "next" || (lab && sd.until === lab)) { complete(key, C.s, `${id}:${sd.i}`); return false; } return true; });
      continue;
    }
    // « en même temps que la suivante » (#completewith) et étapes facultatives (#optional) : ne bloquent pas, montrées « en chemin »
    const cw = tag(st, "completewith", C.me);
    if (cw || tag(st, "optional", C.me) != null) { side.push({ i, acts, tg, until: cw || "next" }); continue; }
    // le joueur est déjà plus loin (une quête d'une des étapes suivantes est dans le journal ou rendue) : les quêtes à PRENDRE ici, loin du joueur,
    // que le joueur a laissées en route, ne ramènent pas en arrière. Pas validée : l'étape revient si le joueur repasse près de là.
    { const pend = acts.filter((a) => !a.info && !a.done && !a.optional);
      if (here && pend.length && pend.every((a) => a.act === "accept")) {
        const takenHere = new Set(raw.filter((a) => a.t === "accept").map((a) => a.id));
        // il faut : une étape suivante dont une quête est déjà prise ou rendue, LOIN de la quête laissée (autre continent ou plus de
        // 1 500 m : le joueur a changé de zone, pas fait un détour), et le joueur sur place près de cette étape-là
        const far = (loc) => !loc || loc.cont !== here.cont || Math.hypot(loc.X - here.X, loc.Y - here.Y) > 600;
        const pendLoc = pend[0].at || tg;
        const apart = (loc) => !pendLoc || loc.cont !== pendLoc.cont || Math.hypot(loc.X - pendLoc.X, loc.Y - pendLoc.Y) > 1500;
        // une fois constaté, retenu (sinon l'étape revient dès que le joueur s'éloigne de l'étape suivante) ; elle revient si le joueur repasse près d'elle
        const bk = `${key2}>`; // « ~ » est pris par visit()
        let ahead = false, there = false;
        for (let j = i + 1; j < Math.min(G.steps.length, i + 16) && !ahead; j++) {
          const sj = G.steps[j];
          if (!condAll(sj.cond, C.me)) continue;
          const locs = [...sj.actions.filter((a) => a.at && applies(a.cond, C.me)).map((a) => a.at), ...(sj.gotos || []).filter((g) => !g.pass && g.X != null).map((g) => ({ cont: g.cont, X: g.X, Y: g.Y }))];
          if (!locs.some(apart)) continue;
          ahead = sj.actions.some((a) => a.id && !takenHere.has(a.id) && applies(a.cond, C.me) && ((a.t === "accept" && (C.log.has(a.id) || turnedIn(C, a.id))) || (a.t === "turnin" && turnedIn(C, a.id))));
          if (ahead) there = locs.some((l) => apart(l) && !far(l));
        }
        // une étape suivante que le joueur a passée (« Passer ») : preuve forte que le joueur est plus loin, pas besoin d'être sur place
        if (!there) for (let j = i + 1; j < Math.min(G.steps.length, i + 16); j++) if (C.s.skipped.has(`${id}:${j}`)) {
          const sj = G.steps[j];
          const locs = sj.actions.filter((a) => a.at && applies(a.cond, C.me)).map((a) => a.at);
          if (!locs.length || locs.some(apart)) { ahead = there = true; break; }
        }
        if (ahead && there && !C.s.behind.has(key2)) { C.s.behind.add(key2); C.s.visited.set(bk, 1); save(key, C.s); }
        ahead = ahead && (there || C.s.visited.has(bk) || C.s.behind.has(key2));
        // laissée : elle ne revient que si le joueur passe vraiment devant le donneur (moins de 200 m), pas à la limite des 600 m
        const gone = (loc) => !loc || loc.cont !== here.cont || Math.hypot(loc.X - here.X, loc.Y - here.Y) > (C.s.visited.has(bk) || C.s.behind.has(key2) ? 200 : 600);
        if (ahead && pend.every((a) => gone(a.at || tg))) {
          if (trace) trace.left.add(i);
          for (const a of pend) { const loc = a.at || tg; leftBehind.push({ text: a.text.replace(/^Prendre /, ""), where: (() => { try { const m = Number(loc?.uimap ?? loc?.map); return loc ? placeOf({ ...loc, uimap: Number.isInteger(m) && m > 0 ? m : undefined })?.zone : null; } catch { return null; } })() }); }
          continue;
        }
      } }
    view.push({ i, st, tg, acts, side });
    break;
  }
  let cur = view[0];
  if (!cur) {
    const nx = nextFor(G, C);
    if (nx && _depth < 3) { const r = await guideState({ key, guide: nx, pos, live, noRoute, now, _depth: _depth + 1 }); return { ...r, switched: { from: titleOf(G), to: r.guide } }; }
    return { guideId: id, guide: titleOf(G), finished: true, next: null, text: `Guide « ${titleOf(G)} » terminé.` };
  }
  let main = cur.acts.filter((a) => !a.info && !a.done);
  const waiting = main.filter((a) => a.kind === "money" && !a.ready);
  const feeder = cur.side.find((s) => s.tg && s.acts.some((a) => a.kind === "mob"));
  // butin suffisant : plus besoin de tuer pour l'argent. Mais si ces monstres comptent pour une quête pas finie qu'on rend à côté
  // du vendeur, on la finit d'abord : un seul aller-retour (rendre + vendre), au lieu de revenir ensuite.
  let groupTrip = null;
  if (!waiting.length && main.some((a) => a.kind === "money" && !a.done) && feeder && cur.tg) {
    const mobs = new Set(G.steps[feeder.i].actions.filter((a) => a.t === "mob").map((a) => a.name));
    const c = questCounting(G, C, cur.i, mobs);
    if (c && !c.complete && c.turnTg && Math.hypot(c.turnTg.X - cur.tg.X, c.turnTg.Y - cur.tg.Y) < 80) groupTrip = c;
  }
  if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") && s.acts.every((a) => a.info || a.kind === "money"))) };
  let promoted = null;
  if (waiting.length && feeder) {
    // Règle : ne jamais faire tuer des monstres qu'une quête proche demande, tant qu'elle n'est pas prise (ils ne compteraient pas).
    const mobs = new Set(G.steps[feeder.i].actions.filter((a) => a.t === "mob" && applies(a.cond, C.me)).map((a) => a.name));
    promoted = questFirst(G, C, cur.i, mobs, id);
  }
  if (groupTrip) {
    const vendorWho = main.find((a) => a.vendor)?.text.replace(/^Vendre les objets gris à /, "") || "le vendeur";
    cur = { ...cur, tg: feeder.tg, hunt: huntName(G, feeder), side: cur.side.filter((s) => s !== feeder) };
    main = [{ text: `Terminer « ${groupTrip.name} » : tuer encore des ${[...new Set(G.steps[feeder.i].actions.filter((a) => a.t === "mob").map((a) => npcFr(a.name)))].join(", ")}`, progress: groupTrip.progress,
      why: `Butin déjà suffisant, mais « ${groupTrip.name} » se rend juste à côté de ${vendorWho} : un seul aller-retour au lieu de deux.` },
      { text: `Ensuite : rendre la quête et vendre le butin à ${vendorWho}` }];
  } else if (promoted) {
    const st = G.steps[promoted.k], who = st.actions.find((a) => a.t === "target" && applies(a.cond, C.me))?.name;
    const acts = st.actions.filter((a) => applies(a.cond, C.me)).map((a) => action(a, C, who, G)).filter(Boolean);
    const qn = qInfo(promoted.quest)?.name;
    cur = { i: promoted.k, st, tg: targetOf(st, C), acts, side: [] };
    main = [...acts.filter((a) => !a.info && !a.done), { text: `Ensuite, tuer : ${[...promoted.mobs].map(npcFr).join(", ")}. Ils compteront pour « ${qn} » et leur butin paiera les sorts.` }];
    main[0] = { ...main[0], why: `D'abord la quête « ${qn} » : les monstres tués avant de l'avoir ne compteraient pas.` };
  } else if (waiting.length && feeder) {
    const next = main.filter((a) => a.kind !== "money").map((a) => ({ text: `Ensuite : ${a.text[0].toLowerCase()}${a.text.slice(1)}` }));
    const mobs = new Set(G.steps[feeder.i].actions.filter((a) => a.t === "mob").map((a) => a.name));
    const counted = questCounting(G, C, cur.i, mobs);
    cur = { ...cur, tg: feeder.tg, hunt: huntName(G, feeder), side: cur.side.filter((s) => s !== feeder) };
    main = [...feeder.acts.filter((a) => a.kind === "mob").map((a) => ({ ...a, text: `${a.text} et ramasser leur butin${counted ? ` (comptent pour « ${counted.name} »)` : ""}`, progress: counted?.progress || null })), ...waiting, ...next];
  }
  // « récupère X » + « achète X à l'HV » : une seule ligne (farmer OU acheter, au choix)
  {
    const col = new Map(main.filter((a) => a.collectItem).map((a) => [a.collectItem, a]));
    main = main.filter((a) => {
      if (!a.auctionItem || !col.has(a.auctionItem)) return true;
      const c = col.get(a.auctionItem);
      c.text += ` — ou les acheter à l'HV${a.priceTxt ? ` (${a.priceTxt.replace(/ à l'HV/, "")})` : ""}`;
      return false;
    });
  }
  // achats : déjà dans les sacs = rien à acheter (le guide ne le sait pas, nous si)
  main = main.filter((a) => !(a.buyItem && (C.bagCount.get(a.buyItem) || 0) > 0 && a.done));
  const st = cur.st;
  const notes = [st.title && fill(st.title, G), st.note && fill(st.note, G)].filter(Boolean);
  // quêtes laissées parce qu'indisponibles : disponibles maintenant ? (niveau atteint, quête préalable rendue)
  { const now2 = [];
    for (const qid of [...C.s.deferred]) {
      if (C.log.has(qid) || turnedIn(C, qid)) { C.s.deferred.delete(qid); continue; }
      const q = qInfo(qid);
      if (!q) { C.s.deferred.delete(qid); continue; }
      const req = Number(q.d?.requiredLevel || 0);
      const pre = [...((q.d?.preQuestSingle || []).length === 1 ? q.d.preQuestSingle : []), ...(q.d?.preQuestGroup || [])].map(Number).filter((x) => x && x !== qid);
      if ((!req || C.level >= req) && pre.every((p) => turnedIn(C, p))) now2.push(`« ${q.name} »${qWho(q, "startedBy") ? ` auprès de ${qWho(q, "startedBy")}` : ""}`);
    }
    if (now2.length) notes.unshift(`Disponible${now2.length > 1 ? "s" : ""} maintenant (laissée${now2.length > 1 ? "s" : ""} plus tôt, faute de niveau ou de quête préalable) : ${now2.slice(0, 3).join(", ")}.`);
  }
  if (notYetQ.size) notes.unshift(`Pas encore disponible${notYetQ.size > 1 ? "s" : ""}, le guide y reviendra : ${[...notYetQ].slice(0, 3).join(", ")}.`);
  if (leftBehind.length) notes.unshift(`Laissée${leftBehind.length > 1 ? "s" : ""} en route (étape déjà dépassée) : ${leftBehind.slice(0, 3).map((x) => `${x.text}${x.where ? ` (${x.where})` : ""}`).join(", ")}. À prendre en repassant par là.`);
  // étapes « de passage » juste avant (Polestar) : dites en chemin
  // on remonte au-delà des étapes cachées (pas pour le joueur) jusqu'à la dernière étape réelle ; au plus 3 indications
  for (let k = cur.i - 1, n = 0, back = 0; k >= 0 && n < 3 && back < 12; k--, back++) {
    const v = G.steps[k];
    if (!v?.ps?.via) { if (shown({ ...v, i: k }, C, G) === true) break; continue; }
    if (!condAll(v.cond, C.me) || (v.ps.when || []).some((w) => { const r = psWhen(w, C, G); return r != null && (w.neg ? r : !r); })) continue;
    const t = simpleFr(v.title, G) || fill(v.title, G); // « Fly to {area:…} » -> « Vole vers … »
    if (t) { notes.unshift(`En chemin : ${t}`); n++; }
  }
  const out = {
    guideId: id, guide: titleOf(G), src: G.src, step: cur.i, total: G.steps.length, doneCount: done.length,
    lines: (main.length ? main : cur.acts.filter((a) => !a.done).length ? cur.acts.filter((a) => !a.done) : [{ text: gotoText(cur, C, G) }]).map((a) => ({ text: a.text, progress: a.progress || null, note: a.note || null, quest: a.quest || null, act: a.act || null, obj: a.obj || null }))
      .filter((a, k, arr) => arr.findIndex((x) => x.text === a.text) === k)
      // monstres à tuer sans quête (réputation, butin) : indiqués sous les consignes
      .concat(cur.acts.filter((a) => a.free && a.text && !main.some((m) => m.text === a.text)).slice(0, 4).map((a) => ({ text: a.text, progress: null, note: a.note || null, quest: null }))),
    also: cur.side.flatMap((s) => s.acts.filter((a) => !a.done)).map((a) => ({ text: a.text, progress: a.progress || null }))
      .filter((a, k, arr) => !main.some((m) => m.text === a.text) && arr.findIndex((b) => b.text === a.text) === k),
    why: [...new Set(main.map((a) => a.why).filter(Boolean))].join(" "),
    notes: [...notes, ...(st.notes || []).filter((n) => applies(n.cond, C.me) && !n.tip && !(REDUNDANT.test(n.text || "") && (n.text || "").length < 45)).map((n) => simpleFr(n.text, G))].filter(Boolean).slice(0, 4),
    manual: !cur.acts.some((a) => !a.info && a.check && !a.done),
    side: cur.side.map((x) => x.i),
    age: C.age,
    lastWhy: C.s.lastWhy && C.s.lastWhy.step < cur.i ? C.s.lastWhy : null,
    reagentChoice: (() => { // l'étape se fait en farmant OU en achetant à l'HV : on propose le choix (gardé pour les étapes suivantes)
      const acts0 = cur.st.actions.filter((a) => applies(a.cond, C.me));
      const a = acts0.find((x) => x.t === "auction" && acts0.some((b) => b.t === "collect" && b.item === x.item));
      if (!a) return null;
      const have = C.bagCount.get(a.item) || 0, need = a.count || 1;
      const auto = !C.s.settings.reagents, hvOk = !!itemPrice(a.item, { market: marketOf(C.d) })?.ah?.value;
      return { current: C.s.settings.reagents || (hvOk ? "hv" : "farm"), auto, item: itemFr(a.item), need, have, hv: have < need ? priceTxt(C, a.item, need - have) : null };
    })(),
  };
  // dernières étapes cachées faute de quête dans le journal (pas prise, ou journal pas encore relu)
  const lastDone = Math.max(-1, ...done.filter((d) => d < cur.i)); // seulement depuis la dernière étape validée
  const mq = [...new Set(missingQ.filter(([si]) => si > lastDone).map(([, q]) => q))].slice(-3).map((q) => `« ${qInfo(q)?.name || q} »`);
  if (mq.length) out.missing = `Passées : ${mq.join(", ")} ${mq.length > 1 ? "ne sont pas" : "n'est pas"} dans le journal de quêtes. Si la quête a été prise : /reload en jeu ; sinon, c'est normal.`;
  // l'étape attend une donnée que le jeu n'a pas encore renvoyée (quête, objet, sort, métier) et le journal date : le dire
  if (C.age?.journal != null && C.age.journal > 600 && cur.acts.some((a) => a.check && !a.done)) out.stale = `Journal et sacs relevés il y a ${C.age.journal < 5400 ? `${Math.round(C.age.journal / 60)} min` : C.age.journal < 129600 ? `${Math.round(C.age.journal / 3600)} h` : `${Math.round(C.age.journal / 86400)} jours`} : si une étape faite ne se valide pas, /reload en jeu (ou « Fait »).`;
  const lp = cur.acts.find((a) => a.loop && !a.done);
  if (lp) { out.loop = lp.loop; if (lp.loopInfo) out.notes.unshift(`Boucle de récolte — ${lp.loopInfo}`); }
  // zones de chasse : pour chaque objectif de quête ouvert (tuer, ou récupérer sur des mobs), les points d'apparition des mobs
  // (base Questie Forever), comme une zone de récolte ; près du joueur ou de l'étape (3 000 m), 200 points par mob au plus
  try { const mz = mobZones(cur, here); if (mz.length) out.mobZones = mz; } catch { /* données absentes : pas de zone */ }
  if (cur.tg) {
    const cont = cur.tg.cont ?? contOf(cur.tg.uimap);
    const [bx, by] = worldToBlock(cur.tg.X, cur.tg.Y);
    out.target = { cont, bx, by, uimap: cur.tg.uimap, X: cur.tg.X, Y: cur.tg.Y };
    // pour le GPS en jeu (« /bt va carte x y PNJ ») : coordonnées en % de la carte, PNJ visé par l'étape
    const rc = one("SELECT * FROM uimap_area WHERE uimap_id = ?", cur.tg.uimap);
    if (rc) { out.target.x = Math.round(((rc.max_y - cur.tg.Y) / (rc.max_y - rc.min_y)) * 1000) / 10; out.target.y = Math.round(((rc.max_x - cur.tg.X) / (rc.max_x - rc.min_x)) * 1000) / 10; }
    const whoEn = cur.st?.actions?.find((a) => a.t === "target" && applies(a.cond, C.me))?.name;
    // la cible est un objectif (tuer, récupérer) et pas un PNJ : pas le nom du donneur de l'étape
    const tAct = cur.acts.find((a) => a.at && !a.done && Math.abs(a.at.X - cur.tg.X) < 1 && Math.abs(a.at.Y - cur.tg.Y) < 1);
    const objTarget = tAct?.act === "complete";
    const npcId = objTarget || cur.hunt ? null : cur.st?.actions?.find((a) => a.npc)?.npc || (whoEn ? idEn(whoEn) : null);
    if (npcId) out.target.npc = npcId;
    out.target.label = cur.hunt || (npcId && npcById(npcId)) || (objTarget && (tAct.text || "").replace(/^Finis d'abord : /, "").replace(/\s*\(«.*$/, "").slice(0, 60)) || out.lines[0]?.text?.slice(0, 60) || "Étape du guide";
    if (pos && !noRoute) {
      await trajet(out, cur.tg, cont, { key, C, pos, here });
    }
  }
  return out;
}
// trajet du joueur à la cible (partagé par les étapes et « Achats »). Loin, sur l'autre continent, ou sans chemin à pied (île, tour qui
// ne s'atteint que par un portail) : itinéraire complet (vols connus, zeppelin, bateau, pierre de foyer, téléportation, portail) ; le
// tracé à pied mène alors à la première étape (maître de vol, quai…). Rien de tout ça : out.noWalk, dit à l'écran.
async function trajet(out, tg, cont, { key, C, pos, here }) {
  const voyage = () => {
    const tr = travelPlan(key, { ...here, uimap: C.mapID }, tg);
    if (!tr || tr.error || !tr.steps.some((x) => x.mode !== "sol")) return false;
    out.travel = { total: tr.totalText, steps: tr.steps.map((x) => `${x.text} (${x.secs < 90 ? `${x.secs} s` : `${Math.round(x.secs / 60)} min`})`), warnings: tr.warnings,
      // tracé de tout le trajet pour la carte (blocs du continent) : chemins à monture, vols et bateaux en ligne
      legs: tr.steps.map((x) => ({ mode: x.mode, cont: x.from.cont, pts: x.pts, a: worldToBlock(x.from.wx, x.from.wy), b: worldToBlock(x.to.wx, x.to.wy) })) };
    const first = tr.steps[0]; // pierre de foyer, téléportation : pas de marche d'abord
    return first?.mode === "sol" && first.to.cont === pos.cont ? worldToBlock(first.to.wx, first.to.wy) : null;
  };
  const marche = async (to, z = null) => { const r = await walkPath(pos.cont, [pos.bx, pos.by], to, { z, horde: hordeOf(C) }).catch(() => null); if (r) out.route = { ...r, cont: pos.cont }; return !!r; };
  const but = worldToBlock(tg.X, tg.Y), ici = here?.cont === cont || (!here && pos.cont === cont);
  const v = here && (!ici || Math.hypot(here.X - tg.X, here.Y - tg.Y) > 1200) ? voyage() : false;
  if (v) await marche(v);
  else if (v === false && ici && !(await marche(but, tg.z ?? null)) && here && !out.travel) { const w = voyage(); if (w) await marche(w); }
  if (!out.route && !out.travel) { if (here && !ici) out.elsewhere = true; else if (ici && hasPaths(cont)) out.noWalk = true; }
}
// notes de RestedXP qui redisent ce que nos lignes disent déjà (en français, avec le nom du PNJ) : pas affichées
const REDUNDANT = /^(Talk to|Speak (to|with)|Accept|Turn in|Fly to|Travel to|Go to|Enter|Head to|Run to)\b/i;
// lieu d'une cible (zone, x, y) et consigne de déplacement explicite : la note du guide si elle est courte, sinon zone + coordonnées
// lieu d'un objectif d'après la base (guide sans coordonnées, comme RestedXP) : le cœur de la zone où apparaissent les mobs à tuer
// ou ceux qui lâchent l'objet, dans la zone de la quête si possible (point d'apparition le plus central)
function objectiveAt(qid, k) {
  try {
    const d = jparse(one("SELECT data FROM quest WHERE id = ?", qid)?.data), o = qObjs(d?.objectives);
    const list = [...o[0].map((x) => ({ npc: [x[0]].flat()[0] })), ...o[1].map(() => null), ...o[2].map((x) => ({ item: [x[0]].flat()[0] }))];
    const e = list[k] || list.find(Boolean);
    const npcs = e?.npc ? [Number(e.npc)] : e?.item ? (jparse(one("SELECT data FROM item WHERE id = ?", Number(e.item))?.data)?.npcDrops || []).slice(0, 4).map(Number) : [];
    for (const npc of npcs) {
      const sp = jparse(one("SELECT data FROM npc WHERE id = ?", npc)?.data)?.spawns || {};
      const zone = String(d?.zoneOrSort > 0 ? d.zoneOrSort : "");
      const [area, pts] = Object.entries(sp).sort((x, y) => (y[0] === zone) - (x[0] === zone) || (y[1]?.length || 0) - (x[1]?.length || 0))[0] || [];
      const good = (pts || []).filter((p) => p?.[0] >= 0);
      if (!good.length) continue;
      const mx = good.reduce((t, p) => t + p[0], 0) / good.length, my = good.reduce((t, p) => t + p[1], 0) / good.length;
      const c = good.sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my))[0];
      const r = one("SELECT * FROM uimap_area WHERE area_id = ?", Number(area));
      if (r) return { map: r.uimap_id, cont: r.map_id, X: r.max_x - (c[1] / 100) * (r.max_x - r.min_x), Y: r.max_y - (c[0] / 100) * (r.max_y - r.min_y) };
    }
  } catch { /* base absente */ }
  return null;
}
// objectifs d'une quête (base Questie) : liste [mobs, objets du décor, objets] si complète, sinon table aux index du Lua (« 1 », « 2 », « 3 »)
const qObjs = (o) => (Array.isArray(o) ? [o[0], o[1], o[2]] : o && typeof o === "object" ? [o["1"], o["2"], o["3"]] : []).map((x) => (Array.isArray(x) ? x : []));
const areaRect = new Map();
// points d'apparition des mobs d'un objectif de quête (tuer, ou récupérer sur eux), dans le monde, à moins de 3 000 m de ref :
// [{ npc, name, pts: [[X, Y]…] }] ; sert à la carte de l'app (mobZones) et à la flèche en jeu (guideplan.js)
function mobSpawns(quest, objIdx, ref, { perMob = 200, maxMobs = 6 } = {}) {
  const obj = qObjs(jparse(one("SELECT data FROM quest WHERE id = ?", quest)?.data)?.objectives);
  const list = [...(obj[0] || []).map((o) => ({ npc: o[0] })), ...(obj[1] || []).map(() => null), ...(obj[2] || []).map((o) => ({ item: o[0] }))];
  const pick = objIdx && list[objIdx - 1] !== undefined ? [list[objIdx - 1]] : list;
  const npcs = [];
  for (const o of pick) {
    if (!o) continue;
    const ids = [o.npc ?? []].flat().map(Number).filter(Boolean);
    if (o.item) for (const it of [o.item].flat()) ids.push(...(jparse(one("SELECT data FROM item WHERE id = ?", Number(it))?.data)?.npcDrops || []).slice(0, 12).map(Number));
    npcs.push(...ids);
  }
  const out = [], seen = new Set();
  for (const npc of npcs) {
    if (seen.has(npc)) continue;
    seen.add(npc);
    const r = one("SELECT name, data FROM npc WHERE id = ?", npc);
    const sp = jparse(r?.data)?.spawns || {};
    const pts = [];
    for (const [area, list2] of Object.entries(sp)) {
      if (!areaRect.has(area)) areaRect.set(area, one("SELECT * FROM uimap_area WHERE area_id = ?", Number(area)) || null);
      const rc = areaRect.get(area);
      if (!rc || rc.map_id !== ref.cont) continue;
      for (const p of list2 || []) {
        if (!(p?.[0] >= 0)) continue;
        const X = rc.max_x - (p[1] / 100) * (rc.max_x - rc.min_x), Y = rc.max_y - (p[0] / 100) * (rc.max_y - rc.min_y);
        if (Math.hypot(X - ref.X, Y - ref.Y) > 3000) continue;
        pts.push([X, Y]);
        if (pts.length >= perMob) break;
      }
    }
    if (pts.length) out.push({ npc, name: r?.name || `PNJ ${npc}`, pts });
    if (out.length >= maxMobs) break;
  }
  return out;
}
function mobZones(cur, here) {
  const ref = here || (cur.tg ? { cont: cur.tg.cont ?? contOf(cur.tg.uimap), X: cur.tg.X, Y: cur.tg.Y } : null);
  if (!ref) return [];
  const out = [], seen = new Set();
  for (const a of cur.acts) {
    if (a.done || a.act !== "complete" || !a.quest) continue;
    for (const z of mobSpawns(a.quest, a.obj, ref)) {
      if (seen.has(z.npc)) continue;
      seen.add(z.npc);
      out.push({ npc: z.npc, name: z.name, cont: ref.cont, pts: z.pts.map(([X, Y]) => worldToBlock(X, Y).map((v) => +v.toFixed(4))), quest: a.quest });
      if (out.length >= 6) return out;
    }
  }
  return out;
}
function placeOf(tg) {
  // la carte donnée par le guide d'abord (les rectangles des zones se chevauchent : la Croisée tombe dans celui de Durotar)
  const r = Number.isInteger(Number(tg.uimap)) && Number(tg.uimap) > 0 && one("SELECT * FROM uimap_area WHERE uimap_id = ?", Number(tg.uimap)); // jamais un tableau (paramètre nommé « 0 »)
  if (r) { const x = ((r.max_y - tg.Y) / (r.max_y - r.min_y)) * 100, y = ((r.max_x - tg.X) / (r.max_x - r.min_x)) * 100;
    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) return { zone: uimapFr(tg.uimap), x: +x.toFixed(1), y: +y.toFixed(1) }; }
  try { const z = toZone(tg.cont ?? contOf(tg.uimap), tg.X, tg.Y); return z?.zone ? z : null; } catch { return null; }
}
// tournures courtes laissées hors traduction (le moteur dit déjà la même chose) : traduites ici si elles servent de consigne
const SIMPLE = [[/^(Talk to|Speak (to|with))\s+(an?\s+|the\s+)?/i, "Parler à "], [/^Accept\s+/i, "Prendre "], [/^Turn in\s+/i, "Rendre "], [/^Fly to\s+/i, "Voler vers "],
  [/^(Travel|Go|Head|Run) to\s+(the\s+)?/i, "Aller à "], [/^Enter\s+(the\s+)?/i, "Entrer dans "], [/^(Back|Return) to\s+(the\s+)?/i, "Retourner à "],
  [/^Hearth(stone)? to\s+/i, "Pierre de foyer vers "], [/^(Take the )?boat to\s+/i, "Bateau vers "], [/^(Take the )?zeppelin to\s+/i, "Zeppelin vers "], [/^(Take the )?tram to\s+/i, "Tram vers "]];
const PLACE_VERBS = new Set(["Aller à ", "Entrer dans ", "Voler vers ", "Retourner à ", "Pierre de foyer vers ", "Bateau vers ", "Zeppelin vers ", "Tram vers "]);
function simpleFr(t, G) {
  const tt = tr(t);
  if (tt !== t) return fill(t, G);
  if (/auctioneer/i.test(t)) return "Parler à un commissaire-priseur (hôtel des ventes)";
  for (const [re, fr] of SIMPLE) if (re.test(t)) {
    let rest = t.replace(re, "").replace(/\s+inside$/i, "");
    const inside = rest.length !== t.replace(re, "").length;
    // nom anglais d'un PNJ du guide -> nom français du jeu
    const id = Object.entries(G?.names || {}).find(([k, v]) => k.startsWith("npc:") && v === rest)?.[0];
    if (id) rest = npcById(Number(id.slice(4))) || rest;
    else if (/^[A-Z][\w'-]*( [A-Z][\w'-]*){0,3}$/.test(rest)) rest = npcFr(rest) || rest; // « Jorn Skyseer » : nom de la base
    rest = fill(rest, G);
    if (PLACE_VERBS.has(fr)) rest = signFr(rest) || taxiFr(rest) || rest; // lieu anglais -> nom du jeu
    return /\b(the|your|you|and|with|until|of|to|north|south|east|west)\b/i.test(rest) ? null
      : `${fr}${rest}${inside ? " (à l'intérieur)" : ""}`.replace(/(^|\s)à Les /, "$1aux ").replace(/(^|\s)à Le /, "$1au ").replace(/(^|\s)(à|dans|vers) (La|Les|Le|L') ?/, (m, a, b, c) => `${a}${b} ${c.toLowerCase()}${c === "L'" ? "" : " "}`);
  }
  const EN = /\b(the|your|you|and|to|with|from|until|of|for|this|then)\b|\b(north|south|east|west|into|onto|inside|outside|near|behind|along|across|toward|towards|through|over|under|up|down)\b|^(Kill|Loot|Use|Click|Grind|Buy|Sell|Wait|Follow|Jump|Swim|Escort|Collect|Open|Equip|Learn|Train|Destroy|Delete|Abandon|Look|Pick|Stand|Make|Ensure|Do|Be|If|Once|Note|Skip|Get|Leave|Hearth|Cast|Mount|Deposit|Withdraw|Craft|Proceed|Walk|Climb|Continue|Stay|Avoid|Drop|Hand|Bring|Return|Grab|Keep|Take|Find|Clear|Run|Ride|Head|Go|Travel|Fly|Enter|Exit|Talk|Speak|Accept|Turn)\b/i;
  return EN.test(t) ? null : fill(t, G); // anglais non traduit : pas affiché (le moteur a sa propre consigne)
}
function gotoText(cur, C, G) {
  const n = (cur.st.notes || []).filter((x) => applies(x.cond, C.me) && x.text).map((x) => simpleFr(x.text, G)).find((t) => t && t.length < 90);
  if (n) return n;
  const z = cur.tg && placeOf(cur.tg);
  return z ? `Aller à ${z.zone} ${z.x}, ${z.y}` : "Aller au point indiqué sur la carte";
}
const labelOf = (st, C) => st.label || tag(st, "label", C.me) || null;
// itinéraire long : gardé quelques secondes par étape et par position (à 200 m près), le calcul parcourt tous les points de vol
const TRAVEL = new Map();
function travelPlan(key, here, tg) {
  const k = `${key}:${tg.cont}:${Math.round(tg.X)}:${Math.round(tg.Y)}:${here.cont}:${Math.round(here.X / 200)}:${Math.round(here.Y / 200)}`;
  const c = TRAVEL.get(k);
  if (c && Date.now() - c.at < 20000) return c.v;
  let v = null;
  try { v = travelRoute(key, { cont: here.cont, wx: here.X, wy: here.Y, uimap: here.uimap }, { cont: tg.cont ?? contOf(tg.uimap), wx: tg.X, wy: tg.Y, uimap: tg.uimap, name: "l'étape du guide" }); } catch { /* base incomplète */ }
  if (TRAVEL.size > 50) TRAVEL.clear();
  TRAVEL.set(k, { at: Date.now(), v });
  return v;
}
const titleOf = (G) => (G.src === "polestar" ? fill(G.title, G) : G.src === "rxp" ? `${guideTitleFr(G.name)}${G.range ? ` (niv. ${G.range.join("-")})` : ""}` : G.name);

// ---------------------------------------------------------------- catalogue pour l'onglet Guide (ce qui vaut pour ce perso)
// dossiers des guides Polestar (noms français : ceux du module Polestar_frFR, et les classes)
const FOLDER_FR = { Druid: "Druide", Hunter: "Chasseur", Mage: "Mage", Paladin: "Paladin", Priest: "Prêtre", Rogue: "Voleur", Shaman: "Chaman", Warlock: "Démoniste", Warrior: "Guerrier",
  Raid: "Raid", "Mounts · Drops": "Montures · Butin", "Mounts · Level 40": "Montures · Niveau 40", "Mounts · Legacy": "Montures · Héritage", "Mounts · Level 60": "Montures · Niveau 60",
  "Mounts · PvP": "Montures · JcJ", "Mounts · Reputation": "Montures · Réputation", "Companion pets · Drops": "Mascottes · Butin", "Companion pets · Vendors": "Mascottes · Marchands",
  "Companion pets · Quests": "Mascottes · Quêtes", "Companion pets · Legacy": "Mascottes · Héritage", "Feast of Winter Veil": "Fête du Voile d'hiver",
  "Reputation · Battlegrounds": "Réputation · Champs de bataille", "Reputation · World": "Réputation · Monde", "Reputation · Raids and dungeons": "Réputation · Raids et donjons",
  "Reputation · Cities": "Réputation · Villes" };
export function guideList({ key, category } = {}) {
  const C = key ? charState(key) : null;
  return catalog().filter((g) => !category || g.category === category).filter((g) => !C || guideFits(g, C))
    .map((g) => ({ id: g.id, src: g.src, title: g.src === "polestar" ? fill(g.title, g) || g.zoneName : g.src === "rxp" ? guideTitleFr(g.title) : g.title, category: g.category, faction: g.faction, minLevel: g.minLevel, maxLevel: g.maxLevel,
      withDungeons: !!g.withDungeons, folder: FOLDER_FR[g.folder] || g.folder || null, steps: g.steps, zone: g.zoneName || null, stats: g.stats }));
}

// ---------------------------------------------------------------- « où j'en suis » (PEX) : quêtes du guide déjà rendues, niveau, rythme estimé
const QSET = new Map();
function questsOf(id) {
  if (QSET.has(id)) return QSET.get(id);
  const G = guide(id), turn = new Set(), xpQ = [];
  for (const st of G.steps) for (const a of st.actions) if (a.t === "turnin" && a.id) turn.add(a.id);
  const v = { turn, total: turn.size };
  QSET.set(id, v); return v;
}
export function guideSuggest({ key, category = "pex", loose = false }) {
  const C = charState(key);
  const list = catalog().filter((g) => g.category === category && guideFits(g, C, loose));
  const scored = [];
  for (const g of list) {
    let q;
    try { q = questsOf(g.id); } catch { continue; }
    const doneN = [...q.turn].filter((id) => turnedIn(C, id)).length;
    const onLog = [...q.turn].filter((id) => C.log.has(id)).length;
    const lo = g.minLevel ?? 1, hi = g.maxLevel ?? 60;
    const frac = q.total ? doneN / q.total : 0;
    // un guide « bon » : le niveau du joueur est dans sa tranche, il n'est pas déjà fait, les quêtes en cours en font partie
    let score = 0;
    if (C.level >= lo - 1 && C.level <= hi) score += 50; else score -= Math.min(40, Math.abs(C.level - (C.level < lo ? lo : hi)) * 8);
    score += onLog * 6 - frac * 60;
    if (frac > 0.9) score -= 100;
    if (g.src === "rxp" && !g.withDungeons) score += 8; // parcours « speedrun » de RestedXP : le plus rapide en solo
    // « #defaultfor » de RestedXP : le guide prévu pour la race du joueur (zone de départ) ; « None » = jamais proposé d'office
    if (g.defaultfor) score += g.defaultfor === "None" ? -25 : applies(g.defaultfor, C.me) ? 30 : -30;
    // départ des Polestar par race (forever/horde/orc/01-durotar…) : même idée
    if (g.src === "polestar" && g.races?.length) score += g.races.includes(C.me.race) ? 25 : -30;
    if (g.withDungeons && !(C.s.settings.dungeons || []).length) score -= 15;
    if (C.s.current === g.id) score += 20;
    // rythme : niveaux gagnés par heure (XP/h rapportée à l'XP d'un niveau au milieu de la tranche), en appoint seulement
    const mid = Math.max(1, Math.min(59, Math.round((lo + hi) / 2)));
    const lph = g.stats?.xph ? g.stats.xph / XP_TO_LEVEL[mid] : null;
    if (lph) score += Math.max(-8, Math.min(12, (lph - 1) * 10));
    // la race du joueur : guide de départ prévu pour elle (sinon : zone de départ d'une autre race, trajet plus long)
    const native = g.src === "polestar" ? !g.races?.length || g.races.includes(C.me.race) || (C.me.race === "Scourge" && g.races.includes("Undead"))
      : !g.defaultfor || g.defaultfor === "None" || applies(g.defaultfor, C.me);
    const raceFor = native ? null : g.src === "polestar" ? (g.races || []).join("/") : g.defaultfor;
    scored.push({ id: g.id, src: g.src, title: g.src === "polestar" ? fill(g.title, g) : g.src === "rxp" ? guideTitleFr(g.title) : g.title, zone: g.zoneName || null, minLevel: lo, maxLevel: hi, done: doneN, total: q.total, onLog, score: Math.round(score),
      withDungeons: !!g.withDungeons, stats: g.stats, lph: lph ? Math.round(lph * 10) / 10 : null, forLevel: C.level >= lo - 1 && C.level <= hi && frac < 0.9, native, raceFor });
  }
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0] || null;
  // autres possibilités : proches du meilleur, sans la variante « avec donjons » du même guide si le joueur ne fait pas les donjons
  const others = scored.slice(1).filter((o) => best && o.score >= best.score - 60 && !(o.withDungeons && !(C.s.settings.dungeons || []).length && o.title === best.title));
  return { level: C.level, current: C.s.current, best, others: others.slice(0, 6), all: loose ? scored : undefined };
}
export const _wowheadObjs = (id) => wowheadObjs(id); // diagnostic
export const _simpleFr = (t) => simpleFr(t, {}); // diagnostic
export const _fill = (t, g) => fill(t, g); // diagnostic
export const _weaponFr = (t) => weaponFr(t); // diagnostic
export const _objText = (t, n) => objText(t, n); // diagnostic
export const _titleFr = (t) => guideTitleFr(t); // diagnostic

// ================================================================= plan d'un métier (artisanat) : objectif, coût, achats d'abord
// Avant de lancer un guide de métier : jusqu'à quel niveau, combien ça coûte (composants à l'HV et chez le marchand, formations,
// recettes), où aller et dans quel ordre. Puis la 1re étape du guide = acheter TOUS les composants jusqu'au niveau visé ;
// ensuite les crafts. Les recettes et rangs restent à leur place (le jeu ne les apprend qu'une fois la compétence atteinte).
const RANK_CAPS = [75, 150, 225, 300];
const RANK_FR = ["Apprenti", "Compagnon", "Expert", "Artisan"];
const RANK_LEVEL = [5, 10, 20, 35]; // niveau du perso demandé par chaque rang (métiers d'artisanat)
let TRAINER_COSTS = null, TRAINER_AT = 0;
function trainerCosts() { // prix relevés par l'addon chez les maîtres (fichier écrit à l'import)
  const f = path.join(DATA_DIR, "trainer-costs.json");
  try { const m = fs.statSync(f).mtimeMs; if (!TRAINER_COSTS || m !== TRAINER_AT) { TRAINER_COSTS = JSON.parse(fs.readFileSync(f, "utf8")); TRAINER_AT = m; } } catch { TRAINER_COSTS ||= {}; }
  return TRAINER_COSTS;
}
const profLineOf = (G) => G?.steps?.flatMap((s) => s.actions).find((a) => a.t === "craft" && a.skillLine)?.skillLine || null;
const isCraftGuide = (G) => /^ps-professions-/.test(G?.id || "") && !!profLineOf(G);
function hereOf(C, pos) {
  if (pos) return posWorld(pos);
  const p = C.d.position;
  if (!p?.mapID || p.x == null) return null;
  const r = one("SELECT * FROM uimap_area WHERE uimap_id = ?", p.mapID);
  return r ? { cont: r.map_id, X: r.max_x - (p.y / 100) * (r.max_x - r.min_x), Y: r.max_y - (p.x / 100) * (r.max_y - r.min_y) } : null;
}
function nearestCand(cands, C, from) {
  const fac = C.me.faction === "Horde" ? "H" : "A";
  let best = null, bd = Infinity;
  for (const c of cands || []) { if (c.faction && !c.faction.includes(fac)) continue; const at = atOf(c); if (!at) continue; const d = from ? wdist(from, at) : 0; if (d < bd || !best) { bd = d; best = { ...c, at }; } }
  return best;
}
export function profPlan({ key, guide: id, target, pos }) {
  const C = charState(key);
  const G = guide(id);
  if (!isCraftGuide(G)) return { craft: false };
  const line = profLineOf(G), here = hereOf(C, pos);
  const cur = Math.max(0, skillOf(C, { skillLine: line }));
  const maxNow = C.d.skills?.find((x) => Number(x.id) === Number(line))?.max || 0;
  const tgt = Math.min(300, Math.max(cur + 1, Math.round(Number(target) || 300)));
  const secOf = (s) => (s.section ? G.sections?.[s.section - 1] : null);
  const inRange = (s) => { const sc = secOf(s); return !sc || (sc.to > cur && sc.from < tgt); };
  const overlap = (s) => { const sc = secOf(s); if (!sc || sc.to <= sc.from) return 1; return Math.max(0, Math.min(1, (Math.min(sc.to, tgt) - Math.max(sc.from, cur)) / (sc.to - sc.from))); };
  // mêmes règles que le guide (variantes selon les recettes connues, conditions…), sans l'objectif enregistré d'un lancement précédent
  const C2 = { ...C, s: { ...C.s, settings: { ...C.s.settings, profTarget: {} } } };
  const steps = cur >= 300 ? [] : G.steps.map((s, i) => ({ s, i })).filter(({ s, i }) => inRange(s) && shown({ ...s, i }, C2, G) === true);
  // guide en duo avec un métier de récolte (Dépeçage + Travail du cuir…) : ce que le joueur récolte ne s'achète pas ; guide d'artisanat seul : on achète tout
  const GATHER_SLUG = { 186: "mining", 182: "herbalism", 393: "skinning", 356: "fishing" };
  const gathered = new Set(steps.flatMap(({ s }) => s.actions.filter((a) => a.t === "collect" && a.gather?.skillLine && a.gather.skillLine !== line && id.includes(GATHER_SLUG[a.gather.skillLine] || "§") && applies(a.cond, C.me)).map((a) => a.item)));
  const yieldOf = (spell) => recipesData().recipes.find((r) => r.spell === Number(spell))?.makes || 1; // une fonte ou une poudre peut rendre plusieurs objets d'un coup
  // composants nets : crafts dans l'ordre, ce qu'un craft produit sert aux suivants, ce que le joueur a déjà compte
  const stock = new Map(), buy = new Map(), farm = new Map(), need = new Map();
  for (const { s } of steps) for (const a of s.actions) {
    if (a.t !== "craft" || !applies(a.cond, C.me)) continue;
    const casts = Math.ceil((a.casts || a.count || 1) * overlap(s));
    if (!casts) continue;
    for (const r of a.reagents || []) {
      const n = r.count * casts;
      need.set(r.item, (need.get(r.item) || 0) + n);
      let have = stock.has(r.item) ? stock.get(r.item) : (C.bagCount.get(r.item) || 0);
      const use = Math.min(have, n); have -= use; stock.set(r.item, have);
      if (n - use > 0) (gathered.has(r.item) ? farm : buy).set(r.item, ((gathered.has(r.item) ? farm : buy).get(r.item) || 0) + n - use);
    }
    if (a.item) stock.set(a.item, (stock.has(a.item) ? stock.get(a.item) : (C.bagCount.get(a.item) || 0)) + casts * yieldOf(a.spell));
  }
  // où : la ville avec un HV la plus proche du joueur, puis le maître et les marchands les plus proches de cette ville (un seul tour)
  const allActs = G.steps.flatMap((s) => s.actions);
  const uniq = (arr) => [...new Map(arr.map((c) => [`${c.npc}:${c.map}:${c.x}:${c.y}`, c])).values()];
  const auctionCands = uniq(allActs.filter((a) => a.t === "auction").flatMap((a) => a.candidates || []));
  const trainerCands = uniq(allActs.filter((a) => (a.t === "trainer" && a.skillLine === line) || (a.t === "learn" && a.skillLine === line)).flatMap((a) => a.candidates || []));
  const ah = nearestCand(auctionCands, C, here);
  const mainTrainer = nearestCand(trainerCands, C, ah?.at || here);
  const vendorCands = new Map();
  for (const a of allActs) if (a.t === "buy" && a.item && a.candidates?.length) vendorCands.set(a.item, uniq([...(vendorCands.get(a.item) || []), ...a.candidates]));
  const lines = [];
  let tAh = 0, tVendor = 0;
  const unknown = [];
  for (const [item, n] of buy) {
    const p = (() => { try { return itemPrice(item, { market: marketOf(C.d) }); } catch { return {}; } })();
    // marchand : seulement s'il est localisé (le guide le donne) et pas plus cher que l'HV ; sinon l'HV
    const sold = vendorCands.has(item) && p.vendorBuy && (!p.ah?.value || p.vendorBuy <= p.ah.value * 1.15);
    if (sold) {
      const v = nearestCand(vendorCands.get(item), C, mainTrainer?.at || here);
      lines.push({ item, name: itemFr(item), n, src: "vendor", unit: p.vendorBuy, total: p.vendorBuy * n, npc: v?.npc || null, npcName: v ? npcById(v.npc) || v.npcName : null, at: v?.at || null, map: v?.map || null });
      tVendor += p.vendorBuy * n;
    } else if (p.ah?.value) {
      lines.push({ item, name: itemFr(item), n, src: "ah", unit: Math.round(p.ah.value), total: Math.round(p.ah.value * n), npc: ah?.npc || null, npcName: ah ? npcById(ah.npc) || ah.npcName : null, at: ah?.at || null, map: ah?.map || null });
      tAh += Math.round(p.ah.value * n);
    } else { lines.push({ item, name: itemFr(item), n, src: "unknown" }); unknown.push(itemFr(item)); }
  }
  // formations de rang et recettes de la tranche (au prix relevé chez les maîtres, s'il est connu)
  const TC = trainerCosts(), skillName = skillFr(line) || "";
  const train = [];
  for (let k = 0; k < 4; k++) {
    const capPrev = k ? RANK_CAPS[k - 1] : 0;
    if (tgt <= capPrev && k) break;
    if (maxNow >= RANK_CAPS[k]) continue;
    const hit = Object.values(TC).find((v) => v.name === skillName && (v.sub || "").toLowerCase() === RANK_FR[k].toLowerCase());
    train.push({ name: `${skillName} (${RANK_FR[k]})`, cost: hit?.cost ?? null, level: RANK_LEVEL[k], skillReq: k ? [0, 50, 125, 200][k] : 0, tooLow: C.level < RANK_LEVEL[k] });
  }
  const recipes = [], seenRec = new Set();
  for (const { s } of steps) for (const a of s.actions) {
    if (a.t !== "learn" || !applies(a.cond, C.me) || seenRec.has(a.spell)) continue;
    seenRec.add(a.spell);
    if (C.recipes.has(a.spell) || (a.makes && C.recipes.has(-a.makes)) || C.spells.has(a.spell)) continue;
    const hit = (a.makes && TC[`item:${a.makes}`]) || Object.values(TC).find((v) => v.name === spellFr(a.spell));
    const t = a.candidates?.length ? nearestCand(a.candidates, C, mainTrainer?.at || here) : null;
    const other = t && mainTrainer && t.npc !== mainTrainer.npc && !(a.candidates || []).some((c) => c.npc === mainTrainer.npc);
    recipes.push({ name: spellFr(a.spell) || a.spellName, cost: hit?.cost ?? null, trainer: t ? npcById(t.npc) || t.npcName : null, where: t ? uimapFr(t.map) : null, otherTrainer: !!other });
  }
  const tTrain = train.reduce((x, r) => x + (r.cost || 0), 0), tRec = recipes.reduce((x, r) => x + (r.cost || 0), 0);
  // arrêts dans le meilleur ordre (le plus proche d'abord, en temps de trajet : vols, bateaux, zeppelins compris)
  const stopsMap = new Map();
  const addStop = (kind, npc, npcName, at, map, what) => { if (!at) return; const k = `${npc || kind}:${Math.round(at.X)}:${Math.round(at.Y)}`; if (!stopsMap.has(k)) stopsMap.set(k, { kind, npc, name: npcName, where: uimapFr(map), at, what: [] }); stopsMap.get(k).what.push(what); };
  for (const l of lines) if (l.at) addStop(l.src === "ah" ? "ah" : "vendor", l.npc, l.npcName, l.at, l.map, `${l.n} × ${l.name}`);
  if (mainTrainer) addStop("trainer", mainTrainer.npc, npcById(mainTrainer.npc) || mainTrainer.npcName, mainTrainer.at, mainTrainer.map, `maître de ${skillName}`);
  const stops = [...stopsMap.values()];
  const ordered = [];
  let from = here;
  const eta = (a, b) => { if (!a || !b) return Infinity; if (a.cont === b.cont && Math.hypot(a.X - b.X, a.Y - b.Y) < 1200) return Math.hypot(a.X - b.X, a.Y - b.Y) / 7;
    try { const r = travelRoute(key, { cont: a.cont, wx: a.X, wy: a.Y }, { cont: b.cont, wx: b.X, wy: b.Y, name: "arrêt" }); return r?.total ?? Infinity; } catch { return Infinity; } };
  while (stops.length) {
    let bi = 0, bt = Infinity;
    stops.forEach((st, i) => { const t = eta(from, st.at); if (t < bt) { bt = t; bi = i; } });
    const st = stops.splice(bi, 1)[0];
    ordered.push({ ...st, secs: Number.isFinite(bt) ? Math.round(bt) : null });
    from = st.at;
  }
  const missingCosts = train.filter((t) => t.cost == null).length + recipes.filter((r) => r.cost == null).length;
  return {
    craft: true, guide: id, skill: skillName, skillLine: line, cur, maxNow, target: tgt, level: C.level, money: C.money,
    buy: lines.sort((a, b) => (a.src === b.src ? b.total - a.total : a.src === "ah" ? -1 : 1)),
    farm: [...farm].map(([item, n]) => ({ item, name: itemFr(item), n })), unknown,
    train, recipes, stops: ordered.map(({ at, ...x }) => x),
    totals: { ah: tAh, vendor: tVendor, train: tTrain, recipes: tRec, all: tAh + tVendor + tTrain + tRec, missingCosts },
    text: { ah: money(tAh), vendor: money(tVendor), train: money(tTrain), recipes: money(tRec), all: money(tAh + tVendor + tTrain + tRec) },
  };
}
// Lancer le guide avec cet objectif : la liste d'achats est figée (ce qu'il faut AVOIR dans les sacs), puis guide en cours
export function guideProfStart({ key, guide: id, target, pos }) {
  const p = profPlan({ key, guide: id, target, pos });
  if (!p.craft) return guideStart({ key, guide: id });
  const s = sess(key);
  s.settings.profTarget = { ...(s.settings.profTarget || {}), [id]: p.target };
  const C = charState(key);
  const have = (it) => C.bagCount.get(it) || 0;
  s.settings.shop = { ...(s.settings.shop || {}), [id]: { done: !p.buy.some((l) => l.src !== "unknown"), items: p.buy.filter((l) => l.src !== "unknown").map((l) => ({ item: l.item, need: l.n + have(l.item), src: l.src, unit: l.unit, npc: l.npc, map: l.map, at: l.at })) } };
  s.current = id;
  return rendu(key, s, { plan: p });
}
// étape « Achats » : tant que les sacs n'ont pas tout, c'est l'étape en cours (arrêt le plus proche d'abord)
async function shopStep({ key, C, G, pos, here, noRoute }) {
  const sh = C.s.settings.shop?.[G.id];
  if (!sh || sh.done) return null;
  const items = sh.items.map((x) => ({ ...x, have: C.bagCount.get(x.item) || 0 }));
  if (items.every((x) => x.have >= x.need)) { sh.done = true; save(key, C.s); return null; }
  const todo = items.filter((x) => x.have < x.need);
  const byStop = new Map();
  for (const x of todo) { const k = `${x.npc || x.src}:${x.at ? Math.round(x.at.X) : ""}`; if (!byStop.has(k)) byStop.set(k, []); byStop.get(k).push(x); }
  let first = null, fd = Infinity;
  for (const arr of byStop.values()) { const d = here && arr[0].at ? wdist(here, arr[0].at) : 0; if (d < fd || !first) { fd = d; first = arr; } }
  const where = (x) => (x.src === "ah" ? `à l'HV${x.map ? ` (${uimapFr(x.map)})` : ""}` : `chez ${x.npc ? npcById(x.npc) : "le marchand"}${x.map ? ` (${uimapFr(x.map)})` : ""}`);
  const lines = todo.map((x) => ({ text: `Acheter ${x.need - x.have} × ${itemFr(x.item)} ${where(x)}${x.unit ? ` (≈ ${money(Math.round(x.unit * (x.need - x.have)))})` : ""}`, progress: { have: x.have, need: x.need }, quest: null, note: null }));
  const out = { guideId: G.id, guide: titleOf(G), src: G.src, step: -1, total: G.steps.length, doneCount: 0, lines, also: [], notes: ["D'abord tous les composants jusqu'à l'objectif, ensuite les crafts."],
    why: "Tout acheter d'un coup : un seul passage à l'HV et chez le marchand, puis les crafts s'enchaînent sans retour en ville.", shopping: true };
  const tg = first?.[0]?.at;
  if (tg) await attachTarget(out, { ...tg, uimap: first[0].map }, first[0].npc, { key, C, pos, here, noRoute, label: first[0].src === "ah" ? "Hôtel des ventes" : null });
  return out;
}
// cible, GPS et trajet d'une étape (partagé par l'étape « Achats »)
async function attachTarget(out, tg, npcId, { key, C, pos, here, noRoute, label }) {
  const cont = tg.cont;
  const [bx, by] = worldToBlock(tg.X, tg.Y);
  out.target = { cont, bx, by, uimap: tg.uimap, X: tg.X, Y: tg.Y };
  const rc = one("SELECT * FROM uimap_area WHERE uimap_id = ?", tg.uimap);
  if (rc) { out.target.x = Math.round(((rc.max_y - tg.Y) / (rc.max_y - rc.min_y)) * 1000) / 10; out.target.y = Math.round(((rc.max_x - tg.X) / (rc.max_x - rc.min_x)) * 1000) / 10; }
  if (npcId) out.target.npc = npcId;
  out.target.label = (npcId && npcById(npcId)) || label || out.lines[0]?.text?.slice(0, 60) || "Étape du guide";
  if (pos && !noRoute) {
    await trajet(out, tg, cont, { key, C, pos, here });
  }
}
export { mobZones as _mobZonesTest }; // tests

// pour les tests unitaires des conditions (tests/conditions.test.mjs) : rien d'autre ne s'en sert
// pour le plan envoyé à l'addon (guideplan.js) : mêmes guides, mêmes conditions et mêmes textes que l'app
export const __plan = { fits: guideFits, folderFr: (f) => FOLDER_FR[f] || f || null, uimapFr, mobSpawns, guide, condAll, tag, action, atOf, targetOf, placeOf, titleOf, nextFor, qInfo, areaFr, itemFr, npcById, npcFr, fill, simpleFr, gotoText, labelOf, uimapOfArea, itemStat, objectiveAt, firstAccept, startItems, skillOf, profLineOf, turnedIn, one, CHECKED, REDUNDANT, STANDING, SKILL_ID, XP_TO_LEVEL, psWhen };
export const __test = { psWhen, charState, action, shown, xpReached };
export const recetteRend = (spell) => { const n = recipesData().recipes.find((r) => r.spell === Number(spell))?.makes || 1; return n > 1 ? n : undefined; };
