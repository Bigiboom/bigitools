// Plan de guide pour le jeu : le guide en cours de chaque perso (déjà corrigé, textes français, lieux, chemins) écrit dans
// Interface\AddOns\BigiTools\Plan.lua. L'addon (Steps.lua) le suit tout seul, en direct : flèche et consignes en jeu.
// Le jeu ne lit ce fichier qu'à la connexion ou au /reload.
//  - ce qui ne change pas pour ce perso (classe, race, faction, réglages du guide) est tranché ICI ;
//  - ce qui change en jouant (journal, sacs, niveau, argent, zone…) part sous forme de conditions, vérifiées par l'addon.
// Le suivi de l'addon doit donner la même étape que guides.js : contrôlé par tests/plan-jeu.test.mjs.
import { taxiId } from "./taxi.js";
import fs from "node:fs";
import path from "node:path";
import { dbs } from "./knowledge.js";
import { DATA_DIR, WOW_DIR } from "./paths.js";
import { cleFichier, saveFile } from "./files.js";
import { worldToBlock } from "./pathing.js";
import { pathJob } from "./pathjobs.js";
import { getPath, setPath, savePaths } from "./pathcache.js";
import { itemPrice, marketOf } from "./prices.js";
import { network, targetGround, saveTargetCache } from "./travel.js";
import * as GUIDES from "./guides.js";

const P = GUIDES.__plan;
const { applies } = GUIDES;
const r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- écriture en Lua
export const luaStr = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n|\r/g, "\\n").replace(/[\u0000-\u001f]/g, " ")}"`;
export function toLua(v) {
  if (v === null || v === undefined) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "nil";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "string") return luaStr(v);
  if (Array.isArray(v)) return `{${v.map(toLua).join(",")}}`;
  return `{${Object.entries(v).filter(([, x]) => x !== null && x !== undefined)
    .map(([k, x]) => `${/^\d+$/.test(k) ? `[${k}]` : /^[A-Za-z_]\w*$/.test(k) && k !== "end" ? k : `[${luaStr(k)}]`}=${toLua(x)}`).join(",")}}`;
}

// ---------------------------------------------------------------- perso « vierge » : sert à écrire les consignes (rien de fait)
function blank(C) {
  return { ...C, level: 60, xpFrac: 0, money: 0, junk: 0, log: new Map(), done: new Set(), bagCount: new Map(), spells: new Set(), spellNames: new Set(),
    spellMax: new Map(), recipes: new Set(), taxi: new Set(), bind: null, mapID: null, subzone: null, d: { ...C.d, classTrainer: null },
    s: { ...C.s, skipped: new Set(), gone: new Set(), visited: new Map(), hsAt: 0, completed: new Set() } };
}
const spellName = (id) => P.one("SELECT name FROM spell WHERE id = ?", Number(id))?.name || null;
const atLua = (at) => (at && at.X != null && Number.isFinite(at.X) ? { c: at.cont, X: r1(at.X), Y: r1(at.Y), r: at.r || undefined } : undefined);
const skillId = (a) => Number(a.skillLine) || P.SKILL_ID[String(a.skill || "").toLowerCase().replace(/[\s_-]/g, "")] || null;

// conditions « cette étape vaut-elle maintenant ? » : même ordre que shown() dans guides.js. null = étape jamais montrée à ce perso.
function conditions(st, C, G) {
  const me = C.me, out = [], set = C.s.settings;
  if (!P.condAll(st.cond, me) || st.ps?.via) return null;
  for (const t of ["hardcore", "hardcoreserver", "som", "ssf", "season"]) if (P.tag(st, t, me) != null && !(t === "season" && /\b0\b/.test(P.tag(st, t, me)))) return null;
  const xr = P.tag(st, "xprate", me);
  if (xr != null) { const m = /^([<>]?)\s*([\d.]+)-?([\d.]*)/.exec(xr) || []; const a = Number(m[2]), b = Number(m[3]) || 4095; if (m[1] === "<" ? !(1 < a) : m[1] === ">" ? !(1 > a) : !(1 >= a && 1 <= b)) return null; }
  const tgt = set.profTarget?.[G.id], sec = st.section ? G.sections?.[st.section - 1] : null;
  if (tgt && sec && sec.from >= tgt) return null;
  const acts = st.actions.filter((a) => applies(a.cond, me));
  const dj = (set.dungeons || []).map((x) => String(x).toUpperCase());
  for (const a of acts) {
    switch (a.t) {
      case "dungeon": if (dj.includes(String(a.dungeon).toUpperCase()) === !!a.not) return null; break;
      case "group": if (!set.groupQuests) return null; break;
      case "solo": if (set.groupQuests) return null; break;
      case "maxlevel": if (a.level) out.push({ k: "maxlevel", n: a.level }); break;
      case "xp": if (a.skipstep) out.push({ k: "xpskip", l: a.level, xp: a.xp || 0, rev: a.reverse || undefined }); break;
      case "isOnQuest": out.push({ k: "on", q: a.ids }); break;
      case "isNotOnQuest": out.push({ k: "noton", q: a.ids }); break;
      case "isQuestTurnedIn": out.push({ k: "tin", q: a.ids }); break;
      case "isQuestAvailable": case "isQuestNotTurnedIn": out.push({ k: "nottin", q: a.ids || [] }); break;
      case "isQuestComplete": out.push({ k: "comp", q: a.ids }); break;
      case "isQuestNotComplete": out.push({ k: "notcomp", q: a.ids || [] }); break;
      case "itemcount": out.push({ k: "item", id: a.item, op: a.op === "<" || a.op === ">" ? a.op : undefined, n: a.count || 0 }); break;
      case "spellmissing": out.push({ k: "spell", s: Number(a.spell), nm: spellName(a.spell) }); break;
      case "zoneskip": out.push({ k: "zskip", z: a.zones || [], inv: a.flags & 1 ? true : undefined }); break;
      case "subzoneskip": { const nm = P.areaFr(a.area); if (nm) out.push({ k: "szskip", nm, inv: a.flags & 1 ? true : undefined }); break; }
      case "bindlocation": { const nm = P.areaFr(a.area); if (nm) out.push({ k: "bskip", nm, inv: a.flags & 1 ? true : undefined }); break; }
      case "cooldown": if (a.kind === "item" && a.cdId === 6948) out.push({ k: "cdskip", op: a.op === "<" ? "<" : undefined, n: a.secs }); break;
      // statistique d'une pièce d'équipement : jugée ici, avec l'équipement du dernier /reload
      case "itemStat": { const v = P.itemStat(C, a); if (v != null && !(a.op === "<" ? v < a.value : a.op === ">" ? v > a.value : v === a.value)) out.push({ k: "skip" }); break; }
      case "skill": if (a.skipstep) out.push({ k: "skskip", id: skillId(a), n: a.value, below: a.below ? true : undefined }); break;
      case "money": if (a.op === "<") { const by = (a.byClass || []).find((x) => applies(x.cond, me)); out.push({ k: "mskip", n: by ? by.copper : Math.round(a.gold * 10000) }); } break;
      case "reputation": { const w = P.STANDING.indexOf(a.standing) > 0 ? P.STANDING.indexOf(a.standing) : Number(a.standing); if (w) out.push({ k: "repskip", f: Number(a.faction), n: w }); break; }
    }
  }
  for (const w of st.ps?.when || []) {
    const c = when(w, C, G);
    if (c === false) return null;
    if (c) out.push(c);
  }
  if (sec?.skillLine) out.push({ k: "sec", id: sec.skillLine, n: sec.to, learn: st.actions.filter((a) => a.t === "learn").map((a) => a.spell) });
  if (set.noDeathSkip && acts.some((a) => a.t === "deathskip") && !acts.some((a) => ["accept", "turnin", "complete"].includes(a.t))) return null;
  return out;
}
// condition Polestar : objet pour l'addon ; null = inconnue (ignorée, comme dans l'app) ; false = jamais pour ce perso
function when(w, C, G) {
  const q = [].concat(w.q ?? []).map(Number), neg = w.neg ? true : undefined;
  switch (w.k) {
    case "zone": { const m = P.uimapOfArea(w.area); return m ? { k: "w", t: "zone", m, neg } : neg ? null : { k: "w", t: "zone", m: -1 }; }
    case "subzone": { const nm = P.areaFr(w.area); return nm ? { k: "w", t: "subzone", nm, neg } : null; }
    case "onquest": return { k: "w", t: "on", q, neg };
    case "complete": return { k: "w", t: "comp", q, neg };
    case "turnedin": return { k: "w", t: "tin", q, neg };
    case "available": return { k: "w", t: "avail", q, n: w.minLevel || undefined, neg };
    case "done": { const i = G.steps.findIndex((x) => x.label === w.label); return { k: "w", t: "done", i, neg }; }
    case "has": return { k: "w", t: "has", id: w.item, n: w.n || 1, neg };
    case "group": return !!C.s.settings.groupQuests === !!w.neg ? false : null;
    case "level": return { k: "w", t: "level", op: w.op || ">=", n: w.n, neg };
    case "money": return { k: "w", t: "money", op: w.op || ">=", n: w.n, neg };
    case "skill": return { k: "w", t: "skill", id: skillId({ skillLine: w.skillLine, skill: w.name }), n: w.n || 1, neg };
    case "taxi": return { k: "w", t: "taxi", n: w.node, neg };
    case "rep": return { k: "w", t: "rep", f: Number(w.faction), n: w.standing, neg };
    case "knows": case "spec": return { k: "w", t: "knows", s: Number(w.spell), nm: spellName(w.spell), neg };
    case "equipped": return { k: "w", t: "equipped", id: w.item, neg };
    case "bound": { const nm = P.areaFr(w.area); return nm ? { k: "w", t: "bound", nm, neg } : null; }
    case "cooldown": return w.item === 6948 ? { k: "w", t: "cd", neg } : null;
    default: return null;
  }
}

// lieux possibles (maîtres, marchands, forges…) pour ce perso : les mêmes que pickCandidate dans guides.js ; l'addon prend le plus proche
function candidates(a, C) {
  const fac = C.me.faction === "Horde" ? "H" : "A", cls = String(C.me.CLASS || "").toUpperCase();
  return (a.candidates || []).filter((c) => (!c.faction || c.faction.includes(fac)) && (!c.races || c.races.includes(C.me.race) || !c.starter) && (!c.classes?.length || !cls || c.classes.includes(cls)))
    .map((c) => { const at = atLua(P.atOf(c)); return at && { ...at, r: 10, nm: c.npc ? P.npcById(c.npc) || c.npcName || undefined : undefined }; }).filter(Boolean);
}

// une action du guide -> enregistrement court pour l'addon
function actionRec(a, st, i, { C, V, G, who, accepts, quests }) {
  if (st.section && a.t === "craft") { // métier avec objectif : validé par la compétence du palier (comme dans l'app)
    const pt = C.s.settings.profTarget?.[G.id], sc = pt ? G.sections?.[st.section - 1] : null;
    if (pt && sc && !a.untilSkill && a.skillLine) a = { ...a, untilSkill: Math.min(sc.to, pt) };
  }
  let r = null;
  try { r = P.action(a, V, who, G); } catch { return null; }
  if (!r) return null;
  const rec = { t: a.t, x: r.text || "", q: a.id || undefined, o: a.obj || undefined, info: r.info || undefined, tr: r.travel || undefined, opt: r.optional || undefined, kd: r.kind || undefined, free: r.free || undefined };
  if (a.quest && !a.id) rec.fq = a.quest; // « ramasse pour la quête » sans identifiant de quête principal
  const cs = a.candidates?.length ? candidates(a, C) : [];
  if (cs.length) rec.cs = cs; else if (a.at) rec.at = atLua(a.at);
  if (a.id && !accepts.has(a.id) && (P.firstAccept(G).get(a.id) ?? Infinity) < i) rec.e = true; // quête que le guide a fait prendre plus tôt
  if (a.skipIfMissing) rec.s = true;
  // PNJ de la consigne : pour le bouton « Cibler » (seulement si c'est bien lui que le texte nomme)
  if (["accept", "turnin", "talk", "trainer", "train", "learn", "vendor", "buy", "fp", "fly", "home"].includes(a.t)) {
    const nm = [a.npc && P.npcById(a.npc), who && P.npcFr(who), /(?: auprès de | chez | à )([^«»()]+)$/.exec(rec.x)?.[1]].find((n) => n && rec.x.includes(n));
    if (nm && !/^l'objet/.test(nm)) rec.np = nm;
  }
  const q = a.id ? P.qInfo(a.id) : null;
  switch (a.t) {
    case "accept": {
      const closed = [...(q?.d?.exclusiveTo || []), ...(q?.d?.breadcrumbForQuestId ? [q.d.breadcrumbForQuestId] : [])].map(Number).filter(Boolean), intro = Number(q?.d?.breadcrumbForQuestId) || undefined;
      const req = Number(q?.d?.requiredLevel || 0);
      if (q) quests[a.id] ||= { n: q.name, l: req || undefined, cl: closed.length ? closed : undefined, bc: intro };
      if (a.preInGuide?.length) rec.pre = a.preInGuide.map(Number);
      break;
    }
    case "turnin": { // pas finie : quoi finir et où, objectif par objectif
      const n = Math.min(8, ["0", "1", "2"].reduce((t, k) => { const o = q?.d?.objectives; const v = Array.isArray(o) ? o[k] : o?.[String(Number(k) + 1)]; return t + (Array.isArray(v) ? v.length : 0); }, 0));
      const all = G.steps.flatMap((s) => s.actions);
      const f = [];
      for (let k = 0; k < n; k++) {
        const src = all.find((x) => x.t === "complete" && (x.id === a.id || x.quest === a.id) && (!x.oi || x.oi === k + 1 || x.obj === k + 1) && x.map != null && x.x != null);
        let sub = null; try { sub = P.action({ ...(src || {}), t: "complete", id: a.id, obj: k + 1 }, V, who, G); } catch { /* sans texte */ }
        const at = src ? P.atOf({ map: src.map, x: src.x, y: src.y }) : P.objectiveAt(a.id, k);
        f.push({ x: `Terminer d'abord : ${sub?.text || q?.name || "l'objectif"}`, at: at ? { ...atLua(at), r: 30 } : undefined });
      }
      if (f.length) rec.f = f;
      break;
    }
    case "xp": { const lv = Math.floor(a.level), xp = a.xp || a.plus || (a.level % 1) || 0; rec.l = lv; rec.xp = xp || undefined; rec.rev = a.reverse || undefined; break; }
    case "money": { const by = (a.byClass || []).find((x) => applies(x.cond, C.me)); rec.n = by ? by.copper : Math.round(a.gold * 10000); break; }
    case "mob": rec.mb = a.name; rec.mn = P.npcFr(a.name); break;
    case "collect": case "buy": case "auction": rec.it = a.item; rec.n = a.count || 1; if (a.quest) rec.fq = a.quest; break;
    case "craft": { const tgt = C.s.settings.profTarget?.[G.id]; rec.it = a.item; rec.n = a.count || 1; if (a.untilSkill) { rec.sk = skillId(a); rec.u = tgt ? Math.min(tgt, a.untilSkill) : a.untilSkill; } break; }
    case "train": case "spec": rec.sp = Number(a.spell); rec.nm = spellName(a.spell) || undefined; break;
    case "learn": rec.sp = Number(a.spell); rec.mk = a.makes || undefined; break;
    case "trainer": if (a.skillLine) { rec.sk = Number(a.skillLine); rec.mx = a.rankMax || undefined; } break;
    case "skill": rec.sk = skillId(a); rec.n = a.value; rec.below = a.below || undefined; break;
    case "rep": rec.fa = Number(a.faction); rec.n = a.standing; break;
    case "fp": rec.nd = a.node || undefined; break;
    case "fly": rec.nd = a.node || taxiId(a.dest, C.me.faction === "Horde") || undefined; break;
    case "home": rec.loc = (a.area ? P.areaFr(a.area) : a.location || a.place) || undefined; break;
    case "zone": rec.z = a.zones || []; break;
    case "subzone": rec.loc = P.areaFr(a.area) || undefined; break;
    case "equip": case "destroy": rec.it = a.item; break;
    case "use": { rec.it = a.item || undefined; // objet qui lance une quête de l'étape : il a servi une fois la quête prise
      const sq = st.actions.filter((x) => x.id && applies(x.cond, C.me) && ["accept", "complete", "turnin", "use", "interact", "collect"].includes(x.t)).map((x) => x.id);
      const si = !a.id && a.item ? [...new Set(sq)].filter((x) => P.startItems(x).includes(Number(a.item))) : [];
      if (si.length) rec.si = si;
      break; }
  }
  return rec;
}

// chemins déjà calculés (mêmes deux points), gardés sur disque : un plan refait ne recalcule que le neuf
async function walk(a, b, horde) {
  const k = [a.c, a.X, a.Y, b.X, b.Y, a.m || 0, b.m || 0, horde ? 1 : 0].map((v) => Math.round(v)).join(":");
  const old = getPath("walks", k);
  if (old !== undefined) return old;
  const v = await pathJob("walk", [a.c, worldToBlock(a.X, a.Y), worldToBlock(b.X, b.Y), { from: a.m, to: b.m, horde }]).catch(() => null);
  setPath("walks", k, v);
  return v;
}
// tous les chemins vers la cible d'une étape (arbre, voir navgrid.funnel) : la flèche en trouve un d'où que le joueur arrive.
// Rendu à plat pour le Lua : x, y, parent (0 = la cible, sinon numéro du point ; un parent avant ses enfants).
async function funnelTo(b, { horde, radius, from }) {
  const k = [b.c, b.X, b.Y, b.m || 0, horde ? 1 : 0, radius, from ? from.X : 0, from ? from.Y : 0].map((v) => Math.round(v)).join(":");
  const old = getPath("funnels", k);
  if (old !== undefined) return old;
  const v = await pathJob("funnel", [b.c, worldToBlock(b.X, b.Y), { to: b.m, horde, radius, spacing: radius > 800 ? 160 : 120, extra: from ? [worldToBlock(from.X, from.Y)] : [] }]).catch(() => null);
  setPath("funnels", k, v);
  return v;
}

// ---------------------------------------------------------------- un guide -> plan
async function compile({ key, G, C, trace, routes = true, funnels = 12, net = null, zones = null }) {
  const V = blank(C), me = C.me, steps = [], quests = {};
  const passed = new Set(trace ? [...C.behindDone || [], ...trace.left] : []);
  if (trace) for (const k of [...C.s.completed, ...C.s.skipped]) { const [g, x] = k.split(":"); if (g === G.id) passed.add(Number(x)); }
  const labels = new Set(G.steps.flatMap((s) => (s.ps?.skipto || []).map((x) => x.to)));
  let via = [], last = null, ahead = 0, nts = 0; // étapes à faire munies de leur arbre de chemins / de leurs vrais trajets vers le réseau
  for (let i = 0; i < G.steps.length; i++) {
    const st = G.steps[i];
    st.i = i;
    const label = P.labelOf(st, C) || undefined;
    if (st.ps?.via && P.condAll(st.cond, me)) { const t = P.simpleFr(st.title, G); if (t) via.push(`En chemin : ${t}`); if (label && labels.has(label)) steps.push({ i, lb: label, hid: true }); continue; }
    const skipto = (st.ps?.skipto || []).filter((sk) => G.steps.some((x, j) => j > i && x.label === sk.to)).map((sk) => { const w = sk.when ? when(sk.when, C, G) : undefined; return w === null || w === false ? null : { to: sk.to, w }; }).filter(Boolean);
    const empty = !st.actions.length && !st.gotos.length;
    const cond = st.emptied ? null : conditions(st, C, G);
    if (!cond || (empty && !skipto.length)) { if (label && labels.has(label)) steps.push({ i, lb: label, hid: true }); continue; }
    const who = st.actions.find((a) => a.t === "target" && applies(a.cond, me))?.name;
    let raw = st.actions.filter((a) => applies(a.cond, me));
    { // farmer ou acheter : même choix que l'app
      const both = new Set(raw.filter((a) => a.t === "auction" && raw.some((b) => b.t === "collect" && b.item === a.item)).map((a) => a.item));
      if (both.size) { const ch = C.s.settings.reagents || ([...both].some((it) => itemPrice(it, { market: marketOf(C.d) })?.ah?.value) ? "hv" : "farm"); raw = raw.filter((a) => !(both.has(a.item) && (ch === "hv" ? a.t === "collect" : a.t === "auction"))); }
    }
    const accepts = new Set(raw.filter((a) => a.t === "accept").map((a) => a.id));
    const pairs = raw.map((a) => [a, actionRec(a, st, i, { C, V, G, who, accepts, quests })]).filter(([, r]) => r);
    const acts = pairs.map(([, r]) => r);
    const useIt = raw.find((a) => a.t === "use" && a.item && a.item !== 6948);
    if (useIt) for (const a of acts) if (a.q && /^Prendre « [^»]+»$/.test(a.x)) a.x += ` : clic droit sur « ${P.itemFr(useIt.item)} » dans le sac`;
    const tg = P.targetOf(st, C), where = tg || acts.map((a) => a.at || a.cs?.[0]).find(Boolean);
    if (tg) for (const a of acts) if (/^Lier la pierre de foyer( \(|$)/.test(a.x)) { const z = P.placeOf(tg); if (z) a.x = a.x.replace("Lier la pierre de foyer", `Lier la pierre de foyer à ${z.zone}`); }
    const cw = P.tag(st, "completewith", me), opt = P.tag(st, "optional", me) != null;
    const notes = [...via, st.title && P.fill(st.title, G), st.note && P.fill(st.note, G), ...(st.notes || []).filter((n) => applies(n.cond, me) && !n.tip && !(P.REDUNDANT.test(n.text || "") && (n.text || "").length < 45)).map((n) => P.simpleFr(n.text, G))]
      .filter(Boolean).slice(0, 3).map((t) => (t.length > 260 ? `${t.slice(0, 257)}…` : t));
    via = [];
    const rec = { i, d: passed.has(i) || undefined, c: cond.length ? cond : undefined, a: acts.length ? acts : undefined, lb: label, cw: cw || (opt ? "next" : undefined), sk: skipto.length ? skipto : undefined,
      g: tg ? atLua(tg) : undefined, n: notes.length ? notes : undefined, gx: !acts.some((a) => !a.info) && tg ? P.gotoText({ st, tg }, V, G) : undefined };
    const map = Number(tg?.uimap ?? raw.find((a) => a.at)?.at.map) || null; // ville sous terre : sortie par l'ascenseur (pathing.js)
    const zTg = tg || (where && { cont: where.c, X: where.X, Y: where.Y });
    if (zTg) { try { rec.z = P.placeOf(zTg)?.zone || undefined; } catch { /* zone inconnue */ } }
    steps.push(rec);
    // guides embarqués : les zones de chasse seulement, allégées ; le chemin se calcule en jeu
    if (zones && !routes && where) for (const [a, r] of pairs) {
      if (a.t !== "complete" || !a.id) continue;
      let z = [];
      try { z = P.mobSpawns(a.id, a.obj, { cont: where.c ?? where.cont, X: where.X, Y: where.Y }, zones); } catch { z = []; }
      if (z.length) r.mz = z.map((m) => ({ n: P.npcById(m.npc) || m.name, p: m.pts.flatMap(([X, Y]) => [Math.round(X), Math.round(Y)]) }));
    }
    // chemin à pied depuis le lieu de l'étape d'avant (routes, ponts, entrées) : la flèche suit ses virages
    if (routes && !rec.d && where && !acts.some((a) => a.cs)) {
      const to = { c: where.c ?? where.cont, X: where.X, Y: where.Y, m: map };
      const prev = last && last.c === to.c ? last : null, dPrev = prev ? Math.hypot(prev.X - to.X, prev.Y - to.Y) : Infinity;
      // prochaines étapes : l'arbre de tous les chemins (le joueur peut arriver d'ailleurs que de l'étape d'avant : ville, vol, cimetière)
      // zones de chasse, sur tout le guide : points d'apparition des mobs de chaque objectif « tuer / ramasser sur eux »
      for (const [a, r] of pairs) {
        if (a.t !== "complete" || !a.id) continue;
        let z = [];
        try { z = P.mobSpawns(a.id, a.obj, { cont: to.c, X: to.X, Y: to.Y }, { perMob: 60, maxMobs: 4 }); } catch { z = []; }
        if (z.length) r.mz = z.map((m) => ({ n: P.npcById(m.npc) || m.name, p: m.pts.flatMap(([X, Y]) => [Math.round(X), Math.round(Y)]) }));
      }
      // vrais trajets au sol entre la cible et les maîtres de vol, quais… (S.Via en jeu), sur les 40 prochaines étapes
      if (net && nts < 40) { nts++; await new Promise((ok) => setImmediate(ok)); rec.nt = targetGround(net, { c: to.c, X: to.X, Y: to.Y }, me.faction === "Horde") || undefined; }
      if (ahead < funnels) {
        ahead++;
        rec.fx = (await funnelTo(to, { horde: me.faction === "Horde", radius: dPrev < 400 ? 700 : 1200, from: prev })) || undefined;
      }
      if (!rec.fx && prev) {
        const d = Math.hypot(last.X - to.X, last.Y - to.Y);
        if (d > 80 && d < 1500) {
          const w = await walk(last, to, me.faction === "Horde");
          // chemin sûr seulement : recherche aboutie, et pas un détour absurde
          // départ gardé (1er point) : sans lui, la flèche ne connaît pas le 1er tronçon ; la cible ferme le chemin
          if (w && !w.cut && w.points.length > 2 && w.meters < d * 3) rec.rt = w.points.slice(0, -1).map(([bx, by]) => [Math.round((32 - by) * 533.33333), Math.round((32 - bx) * 533.33333)]);
        }
      }
    }
    if (where && !cw && !opt) last = { c: where.c ?? where.cont, X: where.X, Y: where.Y, m: map };
  }
  // quêtes prises / rendues dans l'ordre du guide (étape, 1 = prendre ou 2 = rendre, quête) : « où en est-il ? » quand il reprend le guide
  const ek = [], seen = new Set();
  G.steps.forEach((st, i) => {
    if (!P.condAll(st.cond, me)) return;
    for (const a of st.actions) {
      if (!a.id || (a.t !== "accept" && a.t !== "turnin") || !applies(a.cond, me) || seen.has(a.t + a.id)) continue;
      seen.add(a.t + a.id); ek.push(i, a.t === "accept" ? 1 : 2, a.id);
    }
  });
  return { id: G.id, title: P.titleOf(G), steps, quests, ek, taxi: Object.fromEntries([...C.taxi].map((n) => [n, true])), known: C.done.size >= 5 || undefined };
}

// plan d'un perso : guide en cours + le suivant. null si aucun guide en cours.
export async function guidePlan({ key, pos, live, routes = true }) {
  let trace = {};
  let r = await GUIDES.guideState({ key, pos, live, noRoute: true, trace });
  if (r.none) return null;
  if (r.switched) { trace = {}; r = await GUIDES.guideState({ key, pos, live, noRoute: true, trace }); } // passé au guide suivant entre-temps
  const C = trace.C, G = P.guide(r.guideId);
  // réseau de trajets du perso (vols connus, bateaux, zeppelins, portails, pierre de foyer, téléportations) : Steps.lua S.Via
  let net;
  if (routes) { try { net = network(C.d); } catch { net = undefined; } }
  const cur = await compile({ key, G, C, trace, routes, net });
  cur.start = r.finished ? null : r.step;
  cur.at = C.s.settings.planResetAt || undefined;
  const nx = P.nextFor(G, C);
  const next = nx ? await compile({ key, G: P.guide(nx), C: { ...C, behindDone: new Set() }, trace: null, routes, funnels: 3, net }) : null;
  if (!net) { try { net = network(C.d, { ground: false }); } catch { net = undefined; } } // envoi rapide : sans les vrais trajets
  saveTargetCache();
  savePaths();
  return { v: 1, key, t: Math.floor(Date.now() / 1000), cur, next, net };
}

// ---------------------------------------------------------------- fichier de l'addon
// un plan par perso gardé à part (data\guide-plan) : changer de perso ne recalcule pas les autres
const CACHE = path.join(DATA_DIR, "guide-plan");
const cacheFile = (key) => path.join(CACHE, `${cleFichier(key)}.lua`);
const HEAD = "-- Écrit par l'app BigiTools : le guide en cours de chaque perso, suivi en jeu par Steps.lua et Arrow.lua. Ne pas modifier.\n"
  + "-- Guides RestedXP (CC BY-NC-SA 4.0) et Polestar (GPL-3), corrigés et traduits par BigiTools.\n";
const strip = (s) => s.replace(/\bt=\d+/g, "");
function writeIf(file, text) {
  try { if (strip(fs.readFileSync(file, "utf8")) === strip(text)) return false; } catch { /* premier plan */ }
  saveFile(file, text);
  return true;
}
export const planFile = () => path.join(WOW_DIR, "Interface", "AddOns", "BigiTools", "Plan.lua");
// guides présents dans Plan.lua (perso -> { id, titre }) : ce que le jeu a pu lire avant la première écriture de cette session
export function planOnDisk() {
  const out = new Map();
  try { for (const m of fs.readFileSync(planFile(), "utf8").matchAll(/BigiToolsPlans\["([^"]+)"\] = function\(\) return \{.{0,200}?cur=\{id="([^"]+)",title="([^"]+)"/g)) out.set(m[1], { id: m[2], title: m[3] }); } catch { /* pas encore écrit */ }
  return out;
}
export async function writePlan({ key, pos, live, routes = true } = {}) {
  const dir = path.join(WOW_DIR, "Interface", "AddOns", "BigiTools");
  if (!key || !fs.existsSync(dir)) return { ok: false, erreur: "addon BigiTools absent du jeu" };
  // addon d'avant la flèche : rien à lui écrire (l'app propose sa mise à jour)
  if (!fs.existsSync(path.join(dir, "Steps.lua"))) return { ok: false, erreur: "addon à mettre à jour" };
  fs.mkdirSync(CACHE, { recursive: true });
  const plan = await guidePlan({ key, pos, live, routes });
  if (plan) writeIf(cacheFile(key), `BigiToolsPlans[${luaStr(key)}] = function() return ${toLua(plan)} end\n`);
  else fs.rmSync(cacheFile(key), { force: true });
  const known = new Set(dbs().P.prepare("SELECT key FROM character").all().map((r) => path.basename(cacheFile(r.key))));
  const parts = fs.readdirSync(CACHE).filter((f) => known.has(f)).sort().map((f) => fs.readFileSync(path.join(CACHE, f), "utf8"));
  const changed = writeIf(path.join(dir, "Plan.lua"), `${HEAD}BigiToolsPlans = {}\n${parts.join("")}`);
  return { ok: true, changed, guide: plan?.cur.title || null, ids: plan ? [plan.cur.id, plan.next?.id].filter(Boolean) : [], steps: plan?.cur.steps.length || 0, next: plan?.next?.title || null };
}
export const __compile = compile; // guides embarqués dans BigiUI (tools/guides-addon.mjs)
