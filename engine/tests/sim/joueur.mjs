// Joueur simulé : suit un guide comme un joueur sérieux (fait ce que l'étape affichée demande, gagne l'XP des quêtes rendues).
// Sert aux contrôles automatiques de tous les guides (tests/controle-guides.mjs). Il n'invente rien du jeu : il applique au perso
// ce que l'étape demande (prendre, faire les objectifs, rendre, ramasser…) et laisse le moteur décider de la suite.
// Prérequis : BIGITOOLS_DATA pointe vers un dossier de test (tests/env.mjs), jamais vers les données du joueur.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const E = await import("../../src/guides.js");
const FIX = await import("../../src/guidefix.js");
const TR = await import("../../src/travel.js");
const GDB = new DatabaseSync(path.join(process.env.BIGITOOLS_DATA, "game.db"), { readOnly: true });
const PDB = () => new DatabaseSync(path.join(process.env.BIGITOOLS_DATA, "bigitools.db"));

// XP pour passer au niveau suivant (même table que guidefix.js) et XP des quêtes (EG Link)
const NEXT = [0,400,900,1400,2100,2800,3600,4500,5400,6500,7600,8800,10100,11400,12900,14400,16000,17700,19400,21300,23200,25200,27300,29400,31700,34000,36400,38900,41400,44300,47400,50800,54500,58600,62800,67100,71600,76100,80800,85700,90700,95800,101000,106300,111800,117500,123200,129100,135100,141200,147500,153900,160400,167100,173900,180800,187900,195000,202300,209800,217400];
const QB = JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "data", "quests", "quests.json"), "utf8"));
const QUETES = QB.quetes || QB;
const qxp = (id, lvl) => { const q = QUETES[id]; if (!q) return 0; if (q.xp) return q.xp; return Math.round((NEXT[Math.min(59, Math.max(1, q.niveau || lvl))] || 0) / 13); };
const qrow = GDB.prepare("SELECT data, objectives_fr, req_level FROM quest WHERE id = ?");
const qdata = (id) => { try { const r = qrow.get(id); return r ? { d: JSON.parse(r.data || "{}"), obj: JSON.parse(r.objectives_fr || "[]"), req: r.req_level } : null; } catch { return null; } };
const areaName = GDB.prepare("SELECT name FROM area WHERE id = ?");
const nObj = (id) => Math.max(1, qdata(id)?.obj?.length || 1);

const DIRS = { "ps-": "polestar", "bt-": "bt" };
const GCACHE = new Map();
export function loadGuide(id) {
  if (!GCACHE.has(id)) {
    const dir = Object.entries(DIRS).find(([p]) => id.startsWith(p))?.[1] || "rxp";
    GCACHE.set(id, FIX.fixGuide(JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "data", "guides", dir, `${id}.json`), "utf8"))));
  }
  return GCACHE.get(id);
}
export function allGuideIds() {
  const out = [];
  for (const dir of ["rxp", "polestar", "bt"]) {
    const d = path.join(ROOT, "engine", "data", "guides", dir);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith(".json")) {
      const g = JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
      if (Array.isArray(g.steps)) out.push({ id: f.slice(0, -5), src: dir, category: g.category || (dir === "rxp" ? "Leveling" : "?"), faction: g.faction, races: g.races, classes: g.classes, minLevel: g.minLevel, title: g.title });
    }
  }
  return out;
}

const HORDE = ["Orc", "Troll", "Tauren", "Scourge"], ALLY = ["Human", "Dwarf", "Gnome", "NightElf"];
const CLASS_OK = { WARRIOR: [...HORDE, ...ALLY], MAGE: ["Troll", "Scourge", "Human", "Gnome"], PRIEST: ["Troll", "Scourge", "Human", "Dwarf", "NightElf"],
  ROGUE: ["Orc", "Troll", "Scourge", "Human", "Dwarf", "Gnome", "NightElf"], HUNTER: ["Orc", "Troll", "Tauren", "Dwarf", "NightElf"], WARLOCK: ["Orc", "Scourge", "Human", "Gnome"],
  DRUID: ["Tauren", "NightElf"], SHAMAN: ["Orc", "Troll", "Tauren"], PALADIN: ["Human", "Dwarf"] };
const RACE_OF = { "Undead": "Scourge", "Night Elf": "NightElf", "NightElf": "NightElf" };
// perso qui a le droit de suivre ce guide : faction, race et classe demandées par le guide (sinon les plus courantes)
export function pickCharFor(g, id) {
  const fac = g.faction === "Alliance" || /^a[-]/.test(id) ? "Alliance" : g.faction === "Horde" || /^h[-]/.test(id) ? "Horde" : "Horde";
  const pool = fac === "Horde" ? HORDE : ALLY;
  // races demandées : Polestar (races), RestedXP (defaultfor « Gnome/Dwarf », nom « (Dwarf/Gnome) », identifiant)
  const hint = `${g.defaultfor || ""} ${g.name || ""} ${id}`.toLowerCase();
  const fromHint = [["dwarf", "Dwarf"], ["gnome", "Gnome"], ["human", "Human"], ["night", "NightElf"], ["nightelf", "NightElf"], ["orc", "Orc"], ["troll", "Troll"], ["tauren", "Tauren"], ["undead", "Scourge"], ["scourge", "Scourge"]]
    .filter(([k]) => new RegExp(`\\b${k}`).test(hint)).map(([, r]) => r);
  const races = [...(g.races || []).map((r) => RACE_OF[r] || r), ...fromHint].filter((r) => pool.includes(r));
  const cls = String(g.classes?.[0] || (id.match(/^[ah]-(mage|warrior|priest|rogue|hunter|warlock|druid|shaman|paladin)/)?.[1]) || "WARRIOR").toUpperCase();
  const race = (races.length ? races : pool).find((r) => (CLASS_OK[cls] || pool).includes(r)) || pool[0];
  return { faction: fac, race, cls };
}

const CAPITAL = { Horde: { mapID: 1454, x: 50.2, y: 68.4 }, Alliance: { mapID: 1453, x: 62.0, y: 70.0 } };
export const blockPos = (w) => (w ? { cont: w.cont, bx: 32 - w.wy / 533.33333, by: 32 - w.wx / 533.33333 } : null);

export class Joueur {
  constructor({ key, faction, race, cls, level = 1 }) {
    this.key = key;
    this.char = { key, name: "Test", realm: "Test", classFile: cls, raceFile: race, faction, level, money: 0, quests: [], completedQuests: [],
      bags: { 0: { size: 16, items: [] }, 1: { size: 16, items: [] } }, spells: [], taxi: [], skills: [], reputations: [], equipment: {}, professions: {},
      position: { ...CAPITAL[faction] }, bind: null };
    this.live = { level, money: 0, xpFrac: 0, mapID: null };
    this.pos = null;
    this.clock = Date.now();
    this.save();
  }
  me() { return { CLASS: this.char.classFile, race: this.char.raceFile, faction: this.char.faction, level: this.live.level }; }
  save() {
    const db = PDB();
    this.char.level = this.live.level; this.char.money = this.live.money;
    db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(this.key, "Test", "Test", this.char.classFile, this.char.raceFile, this.char.faction, this.live.level, Math.floor(this.clock / 1000), JSON.stringify(this.char));
    db.close();
  }
  tick(ms = 10000) { return (this.clock += ms); }
  gainXp(x) {
    const L = this.live;
    if (!x || L.level >= 60) return;
    let cur = L.xpFrac * NEXT[L.level] + x;
    while (L.level < 60 && cur >= NEXT[L.level]) { cur -= NEXT[L.level]; L.level++; }
    L.xpFrac = L.level >= 60 ? 0 : Math.min(0.99, cur / NEXT[L.level]);
  }
  // quêtes préalables de tout le guide (hors celles que le guide fait lui-même) : rendues d'avance, comme un joueur qui arrive
  // des guides précédents. Récursif sur la base du jeu.
  // niveau de départ : celui du guide (Polestar minLevel, RestedXP range), sinon le plus bas niveau requis de ses quêtes
  static startLevel(g, id) {
    const decl = Number(g.minLevel) || Number(g.range?.[0]) || 0;
    if (decl) return decl;
    const req = g.steps.flatMap((s) => s.actions.filter((a) => a.t === "accept" && a.id).map((a) => qdata(a.id)?.req || 0)).filter((x) => x > 0);
    // quêtes de donjon : on les fait au niveau du donjon, donc au plus haut niveau requis de ses quêtes
    if (/donjon-quetes|Dungeon Quests/i.test(`${id} ${JSON.stringify(g.group || "")}`) && req.length) return Math.min(60, Math.max(...req));
    return req.length ? Math.min(...req) : Math.max(1, Number(id.match(/--(\d+)-/)?.[1]) || 1);
  }
  // quêtes que le guide fait RENDRE sans les faire prendre : elles viennent du guide d'avant, le joueur les a déjà, terminées
  carryOver(g) {
    const acc = new Set(g.steps.flatMap((s) => s.actions.filter((a) => a.t === "accept" && a.id).map((a) => a.id)));
    for (const st of g.steps) for (const a of st.actions) if (a.t === "turnin" && a.id && !acc.has(a.id) && E.applies(a.cond, this.me()) && !this.char.quests.some((x) => x.id === a.id) && !this.char.completedQuests.includes(a.id))
      this.char.quests.push({ id: a.id, complete: true, objectives: [{ have: 1, need: 1, done: true }] });
  }
  prerequisitesOf(g) {
    const inGuide = new Set(g.steps.flatMap((s) => s.actions.filter((a) => a.t === "turnin" && a.id).map((a) => a.id)));
    const done = new Set(this.char.completedQuests);
    const todo = [...new Set(g.steps.flatMap((s) => s.actions.filter((a) => a.t === "accept" && a.id).map((a) => a.id)))];
    const accInGuide = new Set(todo);
    const seen = new Set();
    while (todo.length) {
      const id = todo.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      const q = qdata(id)?.d;
      const pre = [...(q?.preQuestSingle || []), ...(q?.preQuestGroup || [])].map(Number).filter((x) => x > 0);
      for (const p of pre) if (!inGuide.has(p) && !accInGuide.has(p)) { done.add(p); todo.push(p); } // jamais une quête que le guide fait prendre
    }
    this.char.completedQuests = [...done];
  }
  async state(extra = {}) { return E.guideState({ key: this.key, pos: this.pos, live: this.live, noRoute: true, now: this.tick(), ...extra }); }
  // fait ce que l'étape affichée (et ses étapes « en même temps ») demande
  doStep(r, guideId) {
    const g = loadGuide(guideId);
    const acts = [r.step, ...(r.side || []).map((s) => (typeof s === "number" ? s : s.i)).filter((x) => x != null)].flatMap((i) => g.steps[i]?.actions || []).filter((a) => E.applies(a.cond, this.me()));
    const C = this.char;
    const addItem = (id, n) => { const it = C.bags[0].items.find((i) => i.id === id); if (it) it.count = Math.max(it.count, n); else C.bags[0].items.push({ id, count: n, slot: C.bags[0].items.length + 1 }); };
    for (const a of acts) {
      const q = () => C.quests.find((x) => x.id === a.id);
      switch (a.t) {
        case "accept": if (!q() && !C.completedQuests.includes(a.id)) C.quests.push({ id: a.id, complete: false, objectives: Array.from({ length: nObj(a.id) }, () => ({ have: 0, need: 1, done: false })) }); break;
        case "turnin": if (q() || !C.completedQuests.includes(a.id)) { C.quests = C.quests.filter((x) => x.id !== a.id); if (!C.completedQuests.includes(a.id)) { C.completedQuests.push(a.id); this.gainXp(qxp(a.id, this.live.level) * 1.35); } } break;
        case "complete": case "interact": case "use": { const x = a.id && q(); if (x) { const k = Math.max(0, (a.obj || 1) - 1); x.objectives[k] = { have: 1, need: 1, done: true }; if (x.objectives.every((o) => o.done)) x.complete = true; } break; }
        // « monte au niveau N (et X %) » : le joueur farme jusque-là (fraction : a.xp, ou la partie décimale du niveau)
        case "xp": if (!a.skipstep && !a.reverse && !a.below && a.level) {
          // même lecture que le moteur (xpReached) : xp < 0 = à N XP du niveau suivant, xp >= 1 = points d'XP, sinon fraction
          const L = this.live, lv = Math.floor(a.level), xp = a.xp || (a.level % 1) || 0, max = NEXT[lv] || 1e9;
          const want = xp < 0 ? { lv: lv - 1, f: Math.min(0.99, ((NEXT[lv - 1] || max) + xp) / (NEXT[lv - 1] || max) + 0.01) } : { lv, f: xp >= 1 ? xp / max : xp };
          if (want.lv > L.level || (want.lv === L.level && want.f > L.xpFrac)) { L.level = want.lv; L.xpFrac = Math.min(0.99, want.f + 0.005); }
        } break;
        case "money": if (a.op !== "<") this.live.money = Math.max(this.live.money, Math.round(a.gold * 10000) + 500); break;
        case "collect": case "buy": case "auction": addItem(a.item, a.count || 1); { const x = a.id && q(); if (x && a.obj) { x.objectives[a.obj - 1] = { have: 1, need: 1, done: true }; if (x.objectives.every((o) => o.done)) x.complete = true; } } break;
        // fabrique (jusqu'à un rang de métier) : objets en sac et rang atteint
        case "craft": addItem(a.item, a.count || 1); if (a.untilSkill && a.skillLine) { const sk = C.skills.find((x) => x.id === a.skillLine); if (sk) sk.rank = Math.max(sk.rank, a.untilSkill); else C.skills.push({ id: a.skillLine, name: "", rank: a.untilSkill, max: 300 }); } break;
        case "learn": if (!C.skills.some((x) => x.name === "sim")) C.skills.push({ id: -1, name: "sim", rank: 1, max: 1 }); (C.professions.sim ||= { recipes: [] }).recipes.push({ id: a.spell, itemID: a.makes }); break;
        case "rep": { const r = (C.reputations ||= []).find((x) => Number(x.id) === Number(a.faction)); if (r) r.reaction = Math.max(r.reaction, a.standing); else C.reputations.push({ id: Number(a.faction), reaction: a.standing }); break; }
        case "equip": C.equipment[99] = `item:${a.item}:`; break;
        case "destroy": for (const b of Object.values(C.bags)) b.items = b.items.filter((i) => i.id !== a.item); break;
        case "zone": this.live.mapID = a.zones?.[0] ?? this.live.mapID; break;
        // vol : il atterrit dans la zone de destination (nom de lieu du guide -> carte du jeu)
        // (lieu de la prochaine étape qui en a un : c'est là que le guide l'envoie)
        // vol : la destination (lieu de la prochaine étape, à plus de 500 m d'ici) ; le vol lui-même se fait dans leave()
        case "fly": { const here = this.pos; this.fly = null; for (let j = r.step + 1; j < g.steps.length && !this.fly; j++) { const at = g.steps[j].actions.find((x) => x.at && x.at.X != null && E.applies(x.cond, this.me())
            && (!here || x.at.cont !== here.cont || Math.hypot(32 - x.at.Y / 533.33333 - here.bx, 32 - x.at.X / 533.33333 - here.by) > 1))?.at;
          if (at) this.fly = at; }
          // dernière étape du guide : il s'envole vers le guide suivant, loin d'ici
          if (!this.fly && here) this.fly = { cont: here.cont, X: (32 - here.by - 4) * 533.33333, Y: (32 - here.bx) * 533.33333, map: null };
          break; }
        case "train": case "spec": if (a.spell) C.spells.push({ id: a.spell }); break;
        case "abandon": C.quests = C.quests.filter((x) => x.id !== a.id); break;
        case "fp": if (a.node) { C.taxiMaps ||= {}; (C.taxiMaps.sim ||= []).push(a.node); } break; // même champ que l'addon 0.13.9+
        case "home": C.bind = (a.area && areaName.get(a.area)?.name) || a.location || a.place || C.bind; break; // même nom que le moteur (table area)
        case "skill": { if (a.below || a.skipstep) break; const nm = String(a.skill || "").toLowerCase(); const sk = C.skills.find((x) => (a.skillLine && x.id === a.skillLine) || (nm && String(x.name).toLowerCase() === nm));
          if (sk) sk.rank = Math.max(sk.rank, a.value); else C.skills.push({ id: a.skillLine || 0, name: a.skill || "", rank: a.value, max: 300 }); break; }
        case "trainer": if (a.skillLine) { const sk = C.skills.find((x) => x.id === a.skillLine); if (sk) sk.max = Math.max(sk.max || 75, a.rankMax || 75); else C.skills.push({ id: a.skillLine, name: a.skill || "", rank: 1, max: a.rankMax || 75 }); } break;
      }
    }
    this.save();
  }
  // se rend à la cible de l'étape (les étapes sans contrôle possible se valident en y passant puis en repartant)
  moveTo(r) {
    if (r.target) { this.pos = { cont: r.target.cont, bx: r.target.bx, by: r.target.by }; this.live.mapID = r.target.uimap; this.char.position = { mapID: r.target.uimap, x: r.target.x ?? 50, y: r.target.y ?? 50 }; }
  }
  async leave(r, g) {
    if (!this.pos) return;
    // vol : il reste au maître de vol (le moteur demande quelques secondes sur place), s'envole, atterrit à destination
    if (this.fly) {
      if (r.target) { this.pos = { cont: r.target.cont, bx: r.target.bx, by: r.target.by }; this.live.mapID = r.target.uimap; }
      for (let k = 0; k < 3; k++) await this.state({ now: this.tick(5000) }); // 10 s observées sur place (le moteur en demande 6)
      const at = this.fly; this.fly = null;
      this.live.mapID = at.map == null ? undefined : Number(at.map) || this.live.mapID; this.char.position = { mapID: this.live.mapID, x: at.pct?.[0] ?? 50, y: at.pct?.[1] ?? 50 };
      this.pos = { cont: at.cont, bx: 32 - at.Y / 533.33333, by: 32 - at.X / 533.33333 }; this.save();
      await this.state({ now: this.tick(5000) }); await this.state({ now: this.tick(5000) });
      return;
    }
    // étape à plusieurs lieux (explorer A puis B…) : il passe par chacun, comme un vrai joueur
    const locs = g ? (g.steps[r.step]?.actions || []).filter((a) => a.at && E.applies(a.cond, this.me())).map((a) => a.at) : [];
    // le lieu de la cible affichée en dernier (le sien : maître de SA classe…), les autres d'abord
    if (r.target) locs.push({ cont: r.target.cont, X: r.target.X, Y: r.target.Y });
    for (const at of locs.slice(-12)) {
      // coordonnées monde du guide (X, Y), converties comme le moteur (posWorld / worldToBlock)
      const bp = at.X != null ? { cont: at.cont, bx: 32 - at.Y / 533.33333, by: 32 - at.X / 533.33333 } : null;
      if (!bp) continue;
      this.pos = bp;
      await this.state({ now: this.tick(4000) });
      await this.state({ now: this.tick(4000) });
    }
    await this.state({ now: this.tick(1000) });
    await this.state({ now: this.tick(10000) });
    // pierre de foyer, vol : on part loin (le moteur valide une étape sans lieu quand on s'en est éloigné de plus de 150 m)
    const far = !r.target || (r.lines || []).some((l) => /pierre de foyer|Prendre le vol|Voler vers/i.test(l.text || ""));
    this.pos = { ...this.pos, bx: this.pos.bx + (far ? 1.5 : 0.2) };
  }
  // téléporte le perso dans sa capitale (reprise de guide depuis une ville), position lue comme le fait l'app
  toCapital() {
    this.char.position = { ...CAPITAL[this.char.faction] };
    this.save();
    this.pos = blockPos(TR.playerWorld(this.key));
    this.live.mapID = this.char.position.mapID;
  }
  snapshot() { return { char: structuredClone(this.char), live: { ...this.live } }; }
  restore(s) { this.char = structuredClone(s.char); this.live = { ...s.live }; this.save(); }
}
