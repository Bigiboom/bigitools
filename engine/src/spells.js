// Lecture des sorts et talents de Forever (tables spell_info / spell_search de game.db, construites par spelldata.js depuis le
// client du jeu) pour l'assistant : fiche d'un sort, recherche dans les descriptions, sorts et talents d'une classe.
import { dbs } from "./knowledge.js";

const CLASSES = { guerrier: "Guerrier", warrior: "Guerrier", paladin: "Paladin", chasseur: "Chasseur", hunter: "Chasseur", voleur: "Voleur", rogue: "Voleur",
  pretre: "Prêtre", prêtre: "Prêtre", priest: "Prêtre", chaman: "Chaman", shaman: "Chaman", mage: "Mage", demoniste: "Démoniste", démoniste: "Démoniste",
  warlock: "Démoniste", druide: "Druide", druid: "Druide" };
const className = (c) => (c ? CLASSES[String(c).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")] || CLASSES[String(c).toLowerCase()] || null : null);
const ready = () => { try { return !!dbs().G.prepare("SELECT 1 FROM sqlite_master WHERE name = 'spell_info'").get(); } catch { return false; } };
const NOT_READY = "Les sorts détaillés ne sont pas encore dans la base du jeu : elle se met à jour toute seule au prochain lancement de BigiTools (ou Réglages > Base du jeu > « Mettre à jour »). Dis-le au joueur.";
const card = (r) => r && {
  id: r.id, nom: r.name, rang: r.rank || undefined, classe: r.classes || undefined, arbre: r.tree || undefined, talent: r.talent || undefined,
  niveau: (!r.talent && r.level) || undefined, appris_chez_le_maitre: r.trainer ? true : undefined, cout: r.cost || undefined,
  recharge: r.cooldown ? `${r.cooldown >= 60 ? `${Math.round(r.cooldown / 6) / 10} min` : `${r.cooldown} s`}` : undefined,
  incantation: r.cast ? `${r.cast} s` : undefined, portee: r.range ? `${r.range} m` : undefined, duree: r.duration || undefined,
  description: r.descr || undefined, effet_affiche: r.aura || undefined,
};

// fiche d'un sort : par identifiant, sinon par nom (tous ses rangs, le plus haut d'abord)
export function spellCard({ id, nom }) {
  if (!ready()) return NOT_READY;
  const { G } = dbs();
  if (id) { const r = G.prepare("SELECT * FROM spell_info WHERE id = ?").get(Number(id)); return r ? card(r) : null; }
  if (!nom) return "Donne un identifiant ou un nom de sort.";
  let rows = G.prepare("SELECT * FROM spell_info WHERE name = ? COLLATE NOCASE AND descr IS NOT NULL").all(String(nom));
  if (!rows.length) rows = G.prepare("SELECT * FROM spell_info WHERE name LIKE ? AND descr IS NOT NULL LIMIT 40").all(`%${nom}%`);
  if (!rows.length) return null;
  // sorts joueur d'abord (classe connue), puis par niveau décroissant (rang le plus haut)
  rows.sort((a, b) => !!b.classes - !!a.classes || (b.level || 0) - (a.level || 0));
  const best = rows[0];
  // rangs : le sort lui-même, pas l'effet qu'il déclenche et qui porte le même nom (sans coût ni durée)
  const same = rows.filter((r) => r.name === best.name && r.classes === best.classes);
  const castable = same.filter((r) => r.cost || r.duration || r.cast || r.talent);
  const ranks = (castable.length ? castable : same).map((r) => ({ id: r.id, rang: r.rank, niveau: r.level, chiffres: (r.descr || "").match(/\d+(?:,\d+)?/g)?.slice(0, 3).join(" / ") }));
  return { ...card(best), tous_les_rangs: ranks.length > 1 ? ranks.sort((a, b) => (a.niveau || 0) - (b.niveau || 0)) : undefined,
    autres_sorts_du_meme_nom: rows.filter((r) => r.name !== best.name || r.classes !== best.classes).slice(0, 6).map((r) => ({ id: r.id, nom: r.name, classe: r.classes || "aucune (effet, objet, monstre)" })) };
}

// recherche dans les descriptions (texte officiel du jeu) : « vitesse d'attaque », « réduit les dégâts subis », « étourdit »…
export function spellSearch({ texte, classe, talents, joueur = true, max = 25 }) {
  if (!ready()) return NOT_READY;
  const { G } = dbs();
  const words = String(texte || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w\s]/g, " ").split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return "Donne des mots à chercher (ex. « vitesse d'attaque »).";
  const cls = className(classe);
  // mots proches les uns des autres (« vitesse d’attaque » : l'apostrophe et « d » ne comptent pas), dans cet ordre ou non
  const q = words.length > 1 ? `NEAR(${words.map((w) => `"${w}"`).join(" ")}, ${words.length + 3})` : `"${words[0]}"`;
  const rows = G.prepare(`SELECT s.* FROM spell_search f JOIN spell_info s ON s.id = f.id WHERE spell_search MATCH ?
    ${cls ? "AND s.classes LIKE ?" : joueur ? "AND s.classes IS NOT NULL" : ""} ${talents ? "AND s.talent IS NOT NULL" : ""} LIMIT 400`)
    .all(...[q, ...(cls ? [`%${cls}%`] : [])]);
  // un sort par nom et par classe : son rang le plus haut
  const best = new Map();
  for (const r of rows) { const k = `${r.name}|${r.classes}`; if (!best.has(k) || (r.level || 0) > (best.get(k).level || 0)) best.set(k, r); }
  const list = [...best.values()].sort((a, b) => (a.classes || "~").localeCompare(b.classes || "~") || (a.level || 0) - (b.level || 0));
  return { recherche: texte, classe: cls || (joueur ? "toutes les classes (sorts de joueur)" : "tout"), trouves: list.length,
    sorts: list.slice(0, Math.min(60, Number(max) || 25)).map((r) => ({ id: r.id, nom: r.name, classe: r.classes || undefined, arbre: r.tree || undefined,
      talent: r.talent || undefined, niveau: (!r.talent && r.level) || undefined, description: (r.descr || r.aura || "").slice(0, 260) })) };
}

// sorts d'une classe appris chez le maître (par niveau) et ses talents (par arbre, rangée, colonne)
export function classSpells({ classe, niveau_max, arbre, talents_seulement }) {
  if (!ready()) return NOT_READY;
  const cls = className(classe);
  if (!cls) return "Classe inconnue : guerrier, paladin, chasseur, voleur, prêtre, chaman, mage, démoniste ou druide.";
  const { G } = dbs();
  const out = { classe: cls };
  if (!talents_seulement) {
    const rows = G.prepare("SELECT * FROM spell_info WHERE classes LIKE ? AND trainer = 1 AND talent IS NULL AND descr IS NOT NULL AND (? IS NULL OR level <= ?) ORDER BY level, name").all(`%${cls}%`, niveau_max ?? null, niveau_max ?? null);
    const byName = new Map();
    for (const r of rows) { if (arbre && !(r.tree || "").toLowerCase().includes(String(arbre).toLowerCase())) continue; const e = byName.get(r.name); if (!e) byName.set(r.name, { nom: r.name, arbre: r.tree, des_le_niveau: r.level, rangs: 1, dernier_rang: r.rank, id_dernier: r.id, niveau_dernier: r.level, description: (r.descr || "").slice(0, 200) }); else { e.rangs++; e.dernier_rang = r.rank; e.id_dernier = r.id; e.niveau_dernier = r.level; e.description = (r.descr || "").slice(0, 200); } }
    out.sorts_du_maitre = [...byName.values()];
  }
  const tal = G.prepare("SELECT * FROM spell_info WHERE classes LIKE ? AND talent IS NOT NULL").all(`%${cls}%`);
  const t = new Map();
  for (const r of tal) {
    const m = /^(.*), rangée (\d+), colonne (\d+), rang (\d+)\/(\d+)$/.exec(r.talent || "");
    if (!m || (arbre && !m[1].toLowerCase().includes(String(arbre).toLowerCase()))) continue;
    const k = `${m[1]}|${m[2]}|${m[3]}`, rank = Number(m[4]);
    const e = t.get(k);
    if (!e || rank > e.rang_max_vu) t.set(k, { arbre: m[1], rangee: Number(m[2]), colonne: Number(m[3]), nom: r.name, rangs: Number(m[5]), rang_max_vu: rank, id_rang_max: r.id, description_rang_max: (r.descr || r.aura || "").slice(0, 220) });
  }
  out.talents = [...t.values()].sort((a, b) => a.arbre.localeCompare(b.arbre) || a.rangee - b.rangee || a.colonne - b.colonne).map(({ rang_max_vu, ...x }) => x);
  return out;
}
