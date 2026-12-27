// Correcteur de guides : chaque guide (RestedXP ou Polestar) est relu contre la base du jeu (Questie Forever) au chargement,
// sur une copie ; les fichiers d'origine ne changent pas. Les numéros d'étape restent les mêmes (la progression enregistrée
// « guide:étape » reste valable) : seules des actions sont corrigées ou déplacées d'une étape à une autre.
//
// 1. Donneur / receveur : celui du guide s'il est confirmé par la base, sinon celui de la base (RestedXP met le PNJ ciblé de l'étape
//    pour toutes ses quêtes : « Kebok » pour une quête de Krazek). Si ce PNJ n'est pas là où l'étape emmène, son lieu est ajouté.
// 2. Quête prise avant sa quête préalable (rendue plus loin dans le même guide) : la prise est déplacée juste après ce rendu,
//    si aucune étape de la quête ne vient entre les deux.
// 3. Étape vidée par ces déplacements (plus rien à y faire) : marquée « vidée », le guide n'y envoie plus.
// 4. Quête qui n'existe pas dans le client Forever (retirée depuis Classic) : ses actions sont retirées du guide.
// 5. Classe et race requises : chaque action de la quête n'est montrée qu'aux persos qui peuvent la prendre.
// 6. Quêtes exclusives (prendre l'une ferme l'autre) et quêtes d'introduction : jugées en jeu sur le perso du joueur (guides.js), pas ici :
//    dans un guide, ce sont souvent des variantes par faction ou par race (une seule vaut pour le joueur), à ne pas retirer.
// 7. Niveau requis : la prise est déplacée à un retour plus loin chez le même PNJ, quand le niveau estimé (XP des quêtes) l'atteint.
// Le reste (niveau requis pas atteint, quête préalable faite dans un autre guide, objectif « en chemin » pas fini au moment du rendu)
// se juge pendant le jeu, d'après le perso du joueur : voir guides.js (notYet, « Finis d'abord »).
import fs from "node:fs";
import path from "node:path";
import { dbs, npcIdByName as npcByName } from "./knowledge.js";
import { RAW_DIR } from "./paths.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const QC = new Map();
function quest(id) {
  if (!QC.has(id)) { const r = dbs().G.prepare("SELECT data FROM quest WHERE id = ?").get(id); QC.set(id, r ? jparse(r.data) || {} : null); }
  return QC.get(id);
}
// startedBy / finishedBy : [pnj, objets, objets de sac] (liste) ou { "1": …, "2": …, "3": … } (table Lua)
const part = (v, k) => { const x = Array.isArray(v) ? v[k] : v?.[String(k + 1)]; return (Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : []).flat().map(Number).filter(Boolean); };
const npcIdByName = (name) => (name ? npcByName(name) : null);
const RECT = new Map();
function rectOfArea(area) {
  if (!RECT.has(area)) RECT.set(area, dbs().G.prepare("SELECT * FROM uimap_area WHERE area_id = ?").get(Number(area)) || null);
  return RECT.get(area);
}
// points d'apparition d'un PNJ, en coordonnées du monde (comme les lieux des guides : cont, X, Y)
function spawns(npc) {
  const d = jparse(dbs().G.prepare("SELECT data FROM npc WHERE id = ?").get(npc)?.data);
  const out = [];
  for (const [area, pts] of Object.entries(d?.spawns || {})) {
    const r = rectOfArea(area);
    if (!r) continue;
    for (const p of pts || []) if (p?.[0] >= 0) out.push({ map: r.uimap_id, cont: r.map_id, X: r.max_x - (p[1] / 100) * (r.max_x - r.min_x), Y: r.max_y - (p[0] / 100) * (r.max_y - r.min_y), pct: [p[0], p[1]] });
  }
  return out;
}
// quêtes du client (QuestV2) : une quête absente de la base ET du client n'existe pas dans Forever
let CLIENTQ = null, FOREVERQ = null; // quêtes du client (QuestV2) et de Forever (Polestar) : une quête absente des deux n'existe pas
function inClient(id) {
  if (!CLIENTQ) {
    CLIENTQ = new Set();
    try {
      const f = path.join(RAW_DIR, "wago", "QuestV2.csv");
      if (f && fs.existsSync(f)) for (const l of fs.readFileSync(f, "utf8").split("\n")) { const n = Number(l.split(",")[0]); if (n) CLIENTQ.add(n); }
    } catch { /* liste absente : on ne retire rien */ }
  }
  if (!FOREVERQ) { try { FOREVERQ = new Set(JSON.parse(fs.readFileSync(new URL("../data/quests/forever-ids.json", import.meta.url), "utf8")).ids); } catch { FOREVERQ = new Set(); } }
  if (!CLIENTQ.size || !FOREVERQ.size) return true; // une des listes manque : on ne retire rien
  return CLIENTQ.has(id) || FOREVERQ.has(id);
}
// masques Questie : races (bits 0-7 = Humain… Troll ; 32 / 33 = Skyborne de l'Alliance / de la Horde), classes (bit = id - 1)
const RACE_BITS = ["Human", "Orc", "Dwarf", "NightElf", "Scourge", "Tauren", "Gnome", "Troll"];
const ALLI = [0, 2, 3, 6], HORDE = [1, 4, 5, 7];
function raceCond(mask) {
  if (!mask || mask < 0) return null;
  const lo = mask % 4294967296, hi = Math.floor(mask / 4294967296);
  const bit = (b) => (b < 32 ? Math.floor(lo / 2 ** b) % 2 === 1 : Math.floor(hi / 2 ** (b - 32)) % 2 === 1);
  const allA = ALLI.every(bit), allH = HORDE.every(bit), anyA = ALLI.some(bit), anyH = HORDE.some(bit);
  if (allA && allH) return null; // tout le monde
  if (allA && !anyH) return "Alliance";
  if (allH && !anyA) return "Horde";
  const alts = RACE_BITS.filter((_, b) => bit(b));
  if (bit(32)) alts.push("Skyborne Alliance");
  if (bit(33)) alts.push("Skyborne Horde");
  return alts.length ? alts.join("/") : null;
}
const CLASS_FILE = { 0: "WARRIOR", 1: "PALADIN", 2: "HUNTER", 3: "ROGUE", 4: "PRIEST", 6: "SHAMAN", 7: "MAGE", 8: "WARLOCK", 10: "DRUID" };
function classCond(mask) {
  if (!mask || mask < 0) return null;
  const alts = Object.entries(CLASS_FILE).filter(([b]) => Math.floor(mask / 2 ** Number(b)) % 2 === 1).map(([, c]) => c);
  return alts.length && alts.length < 9 ? alts.join("/") : null;
}
// condition « et » : (existante) (nouvelle) — applies() évalue chaque parenthèse puis les jetons ensemble
const andCond = (a, b) => (!a ? b : !b ? a : `(${a}) (${b})`);
// XP des quêtes (Efficient Games) et XP par niveau : pour estimer le niveau du perso au fil d'un guide
let XPQ = null;
const xpOf = (id) => { if (!XPQ) { try { XPQ = JSON.parse(fs.readFileSync(new URL("../data/quests/xp.json", import.meta.url), "utf8")).xp || {}; } catch { XPQ = {}; } } return Number(XPQ[id] || 0); };
const NEXT = [0,400,900,1400,2100,2800,3600,4500,5400,6500,7600,8800,10100,11400,12900,14400,16000,17700,19400,21300,23200,25200,27300,29400,31700,34000,36400,38900,41400,44300,47400,50800,54500,58600,62800,67100,71600,76100,80800,85700,90700,95800,101000,106300,111800,117500,123200,129100,135100,141200,147500,153900,160400,167100,173900,180800,187900,195000,202300,209800];
const dist = (a, b) => (a && b && a.cont === b.cont ? Math.hypot(a.X - b.X, a.Y - b.Y) : Infinity);
// lieu de l'étape : son premier point de passage (pas un simple « passer par »), sinon le lieu d'une de ses actions
const stepLoc = (st) => st.gotos?.find((g) => !g.pass && g.X != null) || st.actions.find((a) => a.at)?.at || null;

// niveau estimé du perso au début de chaque étape : niveau de départ du guide, puis XP des quêtes rendues (× 1,35 pour les
// monstres tués en route, comme le simulateur) et paliers « monte au niveau X » du guide
export function estimateLevels(g) {
  let lv = Number(g.minLevel) || Number((/--(\d+)-/.exec(g.id || g.file || "") || [])[1]) || 1, frac = 0;
  const est = [];
  (g.steps || []).forEach((st, i) => {
    est[i] = lv;
    for (const a of st.actions) {
      if (a.t === "xp" && a.level && !a.reverse) lv = Math.max(lv, Math.floor(a.level));
      if (a.t === "turnin" && a.id && lv < 60) { let x = frac * NEXT[lv] + xpOf(a.id) * 1.35; while (lv < 60 && x >= NEXT[lv]) { x -= NEXT[lv]; lv++; } frac = lv < 60 ? x / NEXT[lv] : 0; }
    }
  });
  return est;
}
export function fixGuide(src) {
  const g = structuredClone(src);
  const fixes = [];
  const steps = g.steps || [];
  const QA = ["accept", "turnin", "complete"];
  // 4. quêtes qui n'existent pas dans Forever (ni dans la base ni dans le client)
  steps.forEach((st, i) => {
    for (let k = st.actions.length - 1; k >= 0; k--) {
      const a = st.actions[k];
      if (!QA.includes(a.t) || !a.id || quest(a.id) || inClient(a.id)) continue;
      st.actions.splice(k, 1); fixes.push({ kind: "inexistante", step: i, quest: a.id, removed: true });
    }
  });
  // 5. classe et race requises
  steps.forEach((st) => {
    for (const a of st.actions) {
      if (!QA.includes(a.t) || !a.id) continue;
      const q = quest(a.id);
      if (!q) continue;
      const c = andCond(raceCond(Number(q.requiredRaces || 0)), classCond(Number(q.requiredClasses || 0)));
      if (c && !a.restricted) { a.cond = andCond(a.cond || null, c); a.restricted = c; }
    }
  });
  // 2. prise avant la quête préalable rendue plus loin
  const turnAt = new Map(); // quête -> premières étapes où elle est rendue
  steps.forEach((st, i) => st.actions.forEach((a) => { if (a.t === "turnin" && a.id && !turnAt.has(a.id)) turnAt.set(a.id, i); }));
  // une prise de quête ne change jamais de public : étape écartée du guide (« skip »), ou réservée à d'autres personnages
  const memePublic = (a, b) => { const de = JSON.stringify(a.cond || []), vers = JSON.stringify(b.cond || []); return de === vers || (vers === "[]" && !de.includes("skip")); };
  // déplacée vers une étape ouverte à tous, la prise garde la condition de l'étape d'où elle vient
  const garde = (a, de, vers) => (JSON.stringify(de.cond || []) === JSON.stringify(vers.cond || []) ? a.cond ?? null : (de.cond || []).reduce(andCond, a.cond || null));
  const usedAt = (id, from, to) => steps.slice(from, to + 1).some((st) => st.actions.some((a) => a.id === id && (a.t === "complete" || a.t === "turnin")));
  const turnedBefore = (p, i) => (turnAt.get(p) ?? Infinity) < i;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    for (let k = st.actions.length - 1; k >= 0; k--) {
      const a = st.actions[k];
      if (a.t !== "accept" || !a.id || a.moved) continue;
      const q = quest(a.id);
      if (!q) continue;
      const pre = [...((q.preQuestSingle || []).length === 1 ? q.preQuestSingle : []), ...(q.preQuestGroup || [])].map(Number).filter((x) => x && x !== a.id);
      const late = pre.filter((p) => !turnedBefore(p, i) && (turnAt.get(p) ?? -1) >= i).map((p) => turnAt.get(p));
      if (!late.length) continue;
      const j = Math.max(...late);
      if (j === i) { // rendu dans la même étape, mais après la prise : on remet la prise après le rendu
        const tk = st.actions.findIndex((x, n) => n > k && x.t === "turnin" && pre.includes(x.id));
        if (tk > k) { st.actions.splice(k, 1); st.actions.splice(tk, 0, { ...a, moved: { from: i, why: "pre" } }); fixes.push({ kind: "ordre", step: i, quest: a.id, to: i }); }
        continue;
      }
      if (usedAt(a.id, i, j) || !memePublic(st, steps[j])) { fixes.push({ kind: "ordre-impossible", step: i, quest: a.id, to: j }); continue; }
      st.actions.splice(k, 1);
      const dst = steps[j].actions, tk = dst.findIndex((x) => x.t === "turnin" && pre.includes(x.id));
      dst.splice(tk >= 0 ? tk + 1 : dst.length, 0, { ...a, cond: garde(a, st, steps[j]), moved: { from: i, why: "pre" } });
      fixes.push({ kind: "ordre", step: i, quest: a.id, to: j });
    }
  }
  // 1. donneur / receveur d'après la base
  steps.forEach((st, i) => {
    const targets = st.actions.filter((a) => a.t === "target").flatMap((a) => a.names || [a.name]).map(npcIdByName).filter(Boolean);
    const loc = stepLoc(st);
    for (const a of st.actions) {
      if ((a.t !== "accept" && a.t !== "turnin") || !a.id) continue;
      const q = quest(a.id);
      if (!q) continue;
      const field = a.t === "accept" ? q.startedBy : q.finishedBy;
      const npcs = part(field, 0), others = part(field, 1).length + part(field, 2).length;
      if (!npcs.length) { if (others && a.npc) { fixes.push({ kind: "pnj", step: i, quest: a.id, from: a.npc, to: "objet" }); delete a.npc; delete a.npcName; } continue; }
      if (a.npc && npcs.includes(Number(a.npc))) continue; // le guide a raison
      // une des cibles de l'étape donne bien cette quête (étape à plusieurs PNJ) : on la lie à celle-là
      const tgt = targets.find((t) => npcs.includes(t));
      const pick = tgt || (() => { // sinon le PNJ de la base le plus proche du lieu de l'étape
        let best = npcs[0], bd = Infinity;
        for (const n of npcs.slice(0, 6)) for (const s of spawns(n)) { const d = dist(s, loc); if (d < bd) { bd = d; best = n; } }
        return best;
      })();
      const was = a.npc || targets[0] || null;
      a.npc = pick; delete a.npcName;
      if (was && Number(was) !== pick) fixes.push({ kind: "pnj", step: i, quest: a.id, from: was, to: pick });
      // ce PNJ n'est pas là où l'étape emmène : son lieu (le point d'apparition le plus proche de l'étape)
      if (!a.at) {
        const sp = spawns(pick);
        let best = null, bd = Infinity;
        for (const s of sp) { const d = loc ? dist(s, loc) : 0; if (d < bd) { bd = d; best = s; } }
        if (best && (!loc || bd > 40)) a.at = { map: best.map, cont: best.cont, X: best.X, Y: best.Y, pct: best.pct, r: null };
      }
    }
  });
  // quêtes préalables que le guide fait rendre AVANT la prise (guide et base d'accord) : seules celles-là servent en jeu à dire
  // « pas encore disponible » (la base se trompe parfois : une quête rendue avant sa « quête préalable » dans un guide joué)
  const turnFirst = new Map();
  steps.forEach((st, i) => st.actions.forEach((a) => { if (a.t === "turnin" && a.id && !turnFirst.has(a.id)) turnFirst.set(a.id, i); }));
  steps.forEach((st, i) => {
    for (const a of st.actions) {
      if (a.t !== "accept" || !a.id) continue;
      const q = quest(a.id);
      const pre = [...((q?.preQuestSingle || []).length === 1 ? q.preQuestSingle : []), ...(q?.preQuestGroup || [])].map(Number).filter((x) => x && x !== a.id);
      const agreed = pre.filter((p) => (turnFirst.get(p) ?? Infinity) <= i);
      if (agreed.length) a.preInGuide = agreed;
    }
  });
  // 7. niveau requis : niveau estimé au fil du guide (niveau de départ + XP des quêtes rendues, × 1,35 pour les monstres tués en
  // route, comme le simulateur), prise déplacée au prochain passage chez le même PNJ où ce niveau est atteint
  {
    const est = estimateLevels(g);
    const npcAt = (st) => new Set(st.actions.filter((a) => (a.t === "accept" || a.t === "turnin") && a.npc).map((a) => Number(a.npc)));
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      for (let k = st.actions.length - 1; k >= 0; k--) {
        const a = st.actions[k];
        if (a.t !== "accept" || !a.id || a.moved) continue;
        const req = Number(quest(a.id)?.requiredLevel || 0);
        if (!req || req <= est[i]) continue;
        const giver = Number(a.npc) || null;
        let j = -1;
        for (let n = i + 1; n < steps.length; n++) if (est[n] >= req && giver && npcAt(steps[n]).has(giver) && memePublic(st, steps[n])) { j = n; break; }
        if (j < 0 || usedAt(a.id, i, j)) { fixes.push({ kind: "niveau-en-jeu", step: i, quest: a.id, why: `niveau ${req}, estimé ${est[i]}` }); continue; }
        st.actions.splice(k, 1);
        steps[j].actions.push({ ...a, cond: garde(a, st, steps[j]), moved: { from: i, why: "niveau" } });
        fixes.push({ kind: "niveau", step: i, quest: a.id, to: j });
      }
    }
  }
  // 3. étapes vidées par les déplacements et les retraits
  steps.forEach((st, i) => {
    const moved = fixes.some((f) => f.step === i && ((f.to != null && f.to !== i) || f.removed));
    if (moved && !st.actions.some((a) => !["target", "goto", "note"].includes(a.t))) { st.emptied = true; fixes.push({ kind: "vidée", step: i }); }
  });
  g.fixes = fixes;
  return g;
}
