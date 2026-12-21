// Sorts et talents de WoW Forever, tirés des tables du client (wago.tools, produit « wowf », français) : la description officielle
// de chaque sort avec ses vrais chiffres (les « $s1 », « $d »… du jeu remplacés par les valeurs), le niveau d'apprentissage, le coût,
// la recharge, la durée, le temps d'incantation, la portée, la classe et l'arbre, la place dans les talents. Construit dans game.db
// (tables spell_info et spell_search) par buildGameDB ; lu par l'assistant (outils sort, chercher_sorts, sorts_classe).
import fs from "node:fs";
import path from "node:path";

export const SPELL_TABLES = ["Spell", "SpellLevels", "SpellMisc", "SpellCooldowns", "SpellPower", "SpellDuration", "SpellRadius",
  "SpellAuraOptions", "SpellCastTimes", "SpellRange", "Talent", "TalentTab", "SkillRaceClassInfo"];
export const CLASS_BITS = { 1: "Guerrier", 2: "Paladin", 4: "Chasseur", 8: "Voleur", 16: "Prêtre", 64: "Chaman", 128: "Mage", 256: "Démoniste", 1024: "Druide" };
const POWER = { 0: "mana", 1: "rage", 2: "focalisation", 3: "énergie", 6: "puissance runique" };

const fmtNum = (v) => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : String(r).replace(".", ","); };
const fmtTime = (ms) => {
  if (ms == null || ms < 0) return "jusqu'à annulation";
  const s = ms / 1000;
  if (s >= 3600 && s % 3600 === 0) return `${s / 3600} h`;
  if (s >= 60 && s % 60 === 0) return `${s / 60} min`;
  if (s >= 120) return `${fmtNum(s / 60)} min`;
  return `${fmtNum(s)} s`;
};
const classesOf = (mask) => Object.entries(CLASS_BITS).filter(([b]) => mask & Number(b)).map(([, n]) => n);

export function buildSpellInfo(db, dir, readCSV) {
  const file = (t) => path.join(dir, `${t}.csv`);
  if (!fs.existsSync(file("Spell"))) return 0;
  const rows = (t) => (fs.existsSync(file(t)) ? readCSV(file(t)) : []);
  const N = (v) => (v === undefined || v === "" ? 0 : Number(v));
  const bySpell = (t, pick) => { const m = new Map(); for (const r of rows(t)) { if (N(r.DifficultyID)) continue; const id = N(r.SpellID); if (!m.has(id)) m.set(id, pick(r)); } return m; };
  const byId = (t, pick) => new Map(rows(t).map((r) => [N(r.ID), pick(r)]));

  const names = new Map(db.prepare("SELECT id, name FROM spell").all().map((r) => [r.id, r.name]));
  const text = byId("Spell", (r) => ({ rank: r.NameSubtext_lang || "", desc: r.Description_lang || "", aura: r.AuraDescription_lang || "" }));
  const eff = new Map(); // sort -> effets par index
  for (const r of rows("SpellEffect")) {
    if (N(r.DifficultyID)) continue;
    const id = N(r.SpellID);
    if (!eff.has(id)) eff.set(id, []);
    eff.get(id)[N(r.EffectIndex)] = { base: N(r.EffectBasePointsF), aura: N(r.EffectAura), effect: N(r.Effect), period: N(r.EffectAuraPeriod), radius: N(r.EffectRadiusIndex_0), chain: N(r.EffectChainTargets), misc: N(r.EffectMiscValue_0) };
  }
  const misc = bySpell("SpellMisc", (r) => ({ cast: N(r.CastingTimeIndex), dur: N(r.DurationIndex), range: N(r.RangeIndex), school: N(r.SchoolMask) }));
  const durations = byId("SpellDuration", (r) => N(r.Duration));
  const radius = byId("SpellRadius", (r) => N(r.Radius));
  const casts = byId("SpellCastTimes", (r) => N(r.Base));
  const ranges = byId("SpellRange", (r) => N(r.RangeMax_0));
  const levels = bySpell("SpellLevels", (r) => ({ base: N(r.BaseLevel), max: N(r.MaxLevel), lvl: N(r.SpellLevel) }));
  const cds = bySpell("SpellCooldowns", (r) => Math.max(N(r.RecoveryTime), N(r.CategoryRecoveryTime)));
  const power = new Map();
  for (const r of rows("SpellPower")) { const id = N(r.SpellID); if (power.has(id)) continue; power.set(id, { cost: N(r.ManaCost), pct: N(r.PowerCostPct), type: N(r.PowerType) }); }
  const auraOpt = bySpell("SpellAuraOptions", (r) => ({ chance: N(r.ProcChance), charges: N(r.ProcCharges) }));

  // valeur d'un jeton du jeu pour le sort sid (effet n, de 1 à 3)
  const val = (sid, k, n) => {
    const e = (eff.get(sid) || [])[(n || 1) - 1];
    const m = misc.get(sid);
    switch (k) {
      case "s": case "m": return e ? Math.abs(e.base) : null;
      case "d": return m ? { time: durations.get(m.dur) ?? null } : null;
      case "a": case "A": return e ? radius.get(e.radius) ?? null : null;
      case "t": return e && e.period ? e.period / 1000 : null;
      case "o": { const d = m ? durations.get(m.dur) : null; return e && e.period && d > 0 ? Math.abs(e.base) * Math.floor(d / e.period) : null; }
      case "n": return auraOpt.get(sid)?.charges || null;
      case "h": return auraOpt.get(sid)?.chance || null;
      case "x": return e?.chain || null;
      case "r": return m ? ranges.get(m.range) ?? null : null;
      default: return null;
    }
  };
  // $?a14748[avec ce talent][sans] (chaînes « $?a1[…]?a2[…][…] » comprises) : le texte par défaut, sans talent ni sort particulier
  const stripConds = (s) => {
    for (let guard = 0; guard < 50; guard++) {
      const i = s.indexOf("$?");
      if (i < 0) return s;
      let p = i + 2, last = "", ok = false;
      const readBracket = () => { if (s[p] !== "[") return null; let depth = 0, j = p; for (; j < s.length; j++) { if (s[j] === "[") depth++; else if (s[j] === "]" && --depth === 0) break; } const c = s.slice(p + 1, j); p = j + 1; return c; };
      const skipCond = () => { const m = /^[!(]*[a-zA-Z]\d+[)]*(?:[|&][!(]*[a-zA-Z]\d+[)]*)*/.exec(s.slice(p)); if (m) p += m[0].length; };
      skipCond();
      if (readBracket() === null) return s.slice(0, i) + s.slice(i + 2);
      while (s[p] === "?") { p++; skipCond(); if (readBracket() === null) break; }
      if (s[p] === "[") { last = readBracket() ?? ""; ok = true; }
      s = s.slice(0, i) + (ok ? last : "") + s.slice(p);
    }
    return s;
  };
  const resolve = (str, sid) => {
    if (!str) return "";
    let s = stripConds(String(str)).replace(/\$(?=[*/+-])/g, "");
    // $/1000;S1 ou $/1000;12345S1 : valeur divisée
    s = s.replace(/\$\/(\d+);(\d+)?([a-zA-Z])(\d)?/g, (_, div, ref, k, n) => { const v = val(ref ? Number(ref) : sid, k.toLowerCase(), Number(n || 1)); return typeof v === "number" ? fmtNum(v / Number(div)) : "?"; });
    const tok = (ref, k, n) => {
      const v = val(ref ? Number(ref) : sid, k.toLowerCase(), Number(n || 1));
      if (v && typeof v === "object") return fmtTime(v.time);
      return typeof v === "number" ? fmtNum(v) : null;
    };
    // ${expression} : jetons remplacés, puis calcul (chiffres et opérateurs seulement)
    s = s.replace(/\$\{([^}]*)\}/g, (_, ex) => {
      const inner = ex.replace(/\$<[^>]+>/g, "1").replace(/\$(\d+)?([sSmMdDaAtToOnNhHxXrRwW])(\d)?/g, (__, ref, k, n) => { const kk = k.toLowerCase() === "w" ? "s" : k.toLowerCase(); const v = val(ref ? Number(ref) : sid, kk, Number(n || 1)); return typeof v === "number" ? String(v) : v && typeof v === "object" && v.time > 0 ? String(v.time / 1000) : "NaN"; });
      if (!/^[\d\s.+\-*/()]+$/.test(inner)) return "?";
      try { const r = Function(`"use strict"; return (${inner});`)(); return Number.isFinite(r) ? fmtNum(r) : "?"; } catch { return "?"; }
    });
    s = s.replace(/\$<[^>]+>/g, "");
    s = s.replace(/\$(\d+)?([sSmMdDaAtToOnNhHxXrRwW])(\d)?/g, (all, ref, k, n) => tok(ref, k.toLowerCase() === "w" ? "s" : k, n) ?? "?");
    // $lsingulier:pluriel; et $gmasculin:féminin; : d'après le dernier nombre écrit avant
    s = s.replace(/\$[lL]([^:;]*):([^;]*);/g, (all, one, many, off, whole) => { const before = whole.slice(0, off).match(/(\d+(?:,\d+)?)\D*$/); return before && before[1] === "1" ? one : many; });
    s = s.replace(/\$[gG]([^:;]*):([^;]*);/g, (_, a) => a);
    s = s.replace(/\?\[([^\]]*)\]\[([^\]]*)\]/g, "$2"); // reste d'une condition de talent : le cas par défaut
    s = s.replace(/de (\d+(?:,\d+)?) à \1\b/g, "$1"); // « de 19 à 19 » : une seule valeur
    return s.replace(/\$\w+/g, "?").replace(/\s+/g, " ").trim();
  };

  // classe et arbre : lignes de compétence des sorts (SkillLineAbility) ; classe d'une ligne : SkillRaceClassInfo
  const skillName = new Map(db.prepare("SELECT id, name, category FROM skill_line").all().map((r) => [r.id, r]));
  const skillClass = new Map();
  for (const r of rows("SkillRaceClassInfo")) { const id = N(r.SkillID), cm = N(r.ClassMask); if (cm && cm !== -1) skillClass.set(id, (skillClass.get(id) || 0) | cm); }
  const ability = new Map();
  for (const r of rows("SkillLineAbility")) {
    const id = N(r.Spell), sk = N(r.SkillLine), line = skillName.get(sk);
    if (!line || ability.has(id)) continue;
    const cm = N(r.ClassMask) || skillClass.get(sk) || 0;
    ability.set(id, { skill: line.name, cat: line.category, classes: classesOf(cm), trainer: N(r.AcquireMethod) === 0 });
  }
  const tabs = byId("TalentTab", (r) => ({ name: r.Name_lang, classes: classesOf(N(r.ClassMask)) }));
  const talent = new Map();
  for (const r of rows("Talent")) {
    const ranks = [];
    for (let k = 0; k < 9; k++) { const v = N(r[`SpellRank_${k}`]); if (v) ranks.push(v); }
    const tab = tabs.get(N(r.TabID));
    ranks.forEach((sp, k) => talent.set(sp, { tree: tab?.name || "", classes: tab?.classes || [], tier: N(r.TierID) + 1, col: N(r.ColumnIndex) + 1, rank: k + 1, of: ranks.length }));
  }

  db.exec(`DROP TABLE IF EXISTS spell_info; DROP TABLE IF EXISTS spell_search;
CREATE TABLE spell_info (id INTEGER PRIMARY KEY, name TEXT, rank TEXT, descr TEXT, aura TEXT, level INTEGER, cost TEXT, cooldown REAL,
  duration TEXT, cast REAL, range REAL, classes TEXT, tree TEXT, talent TEXT, trainer INTEGER);
CREATE VIRTUAL TABLE spell_search USING fts5(id UNINDEXED, name, descr, tokenize = 'unicode61 remove_diacritics 2');`);
  const ins = db.prepare("INSERT INTO spell_info VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  const fts = db.prepare("INSERT INTO spell_search (id, name, descr) VALUES (?, ?, ?)");
  let n = 0;
  const own = !db.isTransaction; // 32 000 lignes : une seule transaction (sinon plus de 2 minutes)
  if (own) db.exec("BEGIN");
  for (const [id, t] of text) {
    const name = names.get(id);
    if (!name) continue;
    const descr = resolve(t.desc, id), aura = resolve(t.aura, id);
    const m = misc.get(id), lv = levels.get(id), pw = power.get(id), ab = ability.get(id), ta = talent.get(id);
    const cost = pw ? (pw.cost ? `${pw.cost} ${POWER[pw.type] || "points"}` : pw.pct ? `${pw.pct} % de la mana de base` : null) : null;
    const dur = m ? durations.get(m.dur) : null;
    const classes = [...new Set([...(ab?.classes || []), ...(ta?.classes || [])])];
    ins.run(id, name, t.rank || null, descr || null, aura || null, lv?.base || lv?.lvl || null, cost, cds.get(id) ? cds.get(id) / 1000 : null,
      dur != null && dur !== 0 ? fmtTime(dur) : null, m && casts.get(m.cast) ? casts.get(m.cast) / 1000 : null, m ? ranges.get(m.range) || null : null,
      classes.length ? classes.join(", ") : null, ta?.tree || (ab && ab.cat === 7 ? ab.skill : null) || null,
      ta ? `${ta.tree}, rangée ${ta.tier}, colonne ${ta.col}, rang ${ta.rank}/${ta.of}` : null, ab?.trainer ? 1 : 0);
    if (descr || aura) fts.run(id, name, `${descr} ${aura}`);
    n++;
  }
  if (own) db.exec("COMMIT");
  return n;
}
