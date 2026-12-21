// Base de savoir vérifiée sur Forever (dossier knowledge) : un sujet ouvre la ou les fiches qui en parlent ; une recherche
// fouille toutes les fiches. Les fiches sont découpées en sections « ## » ; l'assistant lit le sommaire, puis les sections utiles.
import fs from "node:fs";
import path from "node:path";
import { KNOW_DIR as DIR, KNOW_LOCAL } from "./paths.js";

const norm = (s) => String(s || "").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// sujet (mots, sans accents) -> fiches (chemins relatifs, motif accepté : « donjons/* »)
const TOPICS = [
  [/^mage$/, ["classes/mage.md"]], [/chasseur|hunter/, ["classes/chasseur.md"]], [/voleur|rogue/, ["classes/voleur.md"]],
  [/chaman|shaman/, ["classes/chaman.md"]], [/guerrier|warrior/, ["classes/guerrier.md"]], [/pretre|priest/, ["classes/pretre.md"]],
  [/demoniste|warlock|demo\b/, ["classes/demoniste.md"]], [/druide|druid/, ["classes/druide.md"]], [/paladin|pal\b/, ["classes/paladin.md"]],
  [/hotfix|patch|nerf|buff|changement recent/, ["hotfixes.md"]],
  [/level|zone/, ["leveling-zones.md"]],
  [/^or$|gold|argent|economie|\bhv\b|vendre|prix/, ["farm-or.md"]],
  [/farm|aoe|spot/, ["farm-aoe.md"]],
  [/raid|onyxia|hyjal|barrow|cœur du magma|coeur du magma/, ["donjons/raids.md"]],
  [/donjon|dungeon|instance/, ["donjons/*"]],
  [/recolte|herbo|minage|mine\b|depecage|peche|cuisine|secourisme/, ["metiers/recolte-secondaires.md"]],
  [/metier|artisanat|craft|alchimie|forge|enchant|ingenier|cuir|couture|tailleur/, ["metiers/artisanat.md", "metiers/recolte-secondaires.md"]],
  [/forever|nouveau|nouveaute|contenu|rives|riverglades|krol|hyjal|zul'mashar|shaper/, ["forever/contenu-neuf.md"]],
  [/bis\b|equipement|stuff|gear|pre-raid|preraid/, ["equipement/bis.md"]],
  [/pvp|jcj|honneur|champ de bataille|\bbg\b|arene/, ["forever/pvp.md", "forever/systemes.md"]],
  [/astuce|communaute|meta\b|reddit|piege|bug/, ["forever/astuces-communaute.md"]],
  [/systeme|legacy|camp|reputation|monture|world buff|favor|writ|undermine|marche noir/, ["forever/systemes.md"]],
];

function allFiles() {
  const out = [];
  const walk = (d, rel = "") => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      if (f.isDirectory()) { if (!f.name.startsWith("_")) walk(path.join(d, f.name), rel + f.name + "/"); }
      else if (f.name.endsWith(".md") && !f.name.startsWith("_")) out.push(rel + f.name);
    }
  };
  if (fs.existsSync(DIR)) walk(DIR);
  return out;
}
const sections = (text) => text.split(/\n(?=## )/);
const titleOf = (p) => p.split("\n")[0].replace(/^#+ /, "");
// fiche livrée, complétée par les sections ajoutées sur ce poste (journal des hotfixes) qui n'y sont pas encore
export function readFiche(rel) {
  let main = "", extra = "";
  try { main = fs.readFileSync(path.join(DIR, rel), "utf8"); } catch { /* absente de cette version */ }
  if (KNOW_LOCAL) try { extra = fs.readFileSync(path.join(KNOW_LOCAL, rel), "utf8"); } catch { /* aucun ajout */ }
  return mergeFiche(main, extra);
}
export function mergeFiche(main, extra) {
  if (!extra) return main;
  if (!main) return extra;
  const known = new Set(sections(main).map((p) => titleOf(p).trim()));
  const add = sections(extra).slice(1).filter((p) => !/^0\. /.test(titleOf(p)) && !known.has(titleOf(p).trim()));
  const [head, ...rest] = sections(main);
  return [head, ...add, ...rest].join("\n");
}
const read = readFiche;

function resolve(sujet) {
  const s = norm(sujet).trim();
  const files = allFiles();
  for (const [re, list] of TOPICS) if (re.test(s)) {
    const got = list.flatMap((l) => (l.endsWith("/*") ? files.filter((f) => f.startsWith(l.slice(0, -1)) && !f.endsWith("raids.md")) : files.includes(l) ? [l] : []));
    if (got.length) return got;
  }
  // nom de fichier
  const byName = files.filter((f) => norm(f).includes(s));
  return byName;
}

// Recherche dans toutes les fiches : sections dont le titre ou le texte contient tous les mots
export function searchKnowledge(query, max = 14000) {
  const words = norm(query).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return "Recherche vide.";
  const hits = [];
  for (const f of allFiles()) {
    for (const p of sections(read(f)).slice(1)) {
      const n = norm(p);
      if (!words.every((w) => n.includes(w))) continue;
      const t = norm(titleOf(p));
      const inTitle = words.filter((w) => t.includes(w)).length;
      // fréquence du mot le plus rare : une section qui en parle vraiment passe devant une simple mention
      const freq = Math.min(...words.map((w) => n.split(w).length - 1));
      const meta = /en-tete|url|contradiction|sources|non verifie/.test(t) ? 1000 : 0;
      hits.push({ f, p, score: inTitle * 100 + Math.min(freq, 30) * 3 - meta - p.length / 4000 });
    }
  }
  if (!hits.length) return `Rien dans les fiches pour « ${query} ». Fiches : ${allFiles().join(", ")}. Ce point n'est pas encore vérifié pour Forever.`;
  hits.sort((a, b) => b.score - a.score);
  let out = "", used = 0;
  const rest = [];
  for (const h of hits) {
    if (used + h.p.length > max && out) { rest.push(`${h.f} › ${titleOf(h.p)}`); continue; }
    out += `\n\n[${h.f}]\n${h.p}`;
    used += h.p.length;
  }
  return out.trim() + (rest.length ? `\n\nAussi trouvé (relis avec sujet + section) : ${rest.slice(0, 20).join(" | ")}` : "");
}

export function knowledge(sujet, section) {
  const files = resolve(sujet);
  if (!files.length) return searchKnowledge(sujet);
  if (!section) {
    return files.map((f) => {
      const parts = sections(read(f));
      return `### ${f}\n${parts[0].slice(0, files.length > 1 ? 400 : 1200)}\nSections : ${parts.slice(1).map(titleOf).join(" | ")}`;
    }).join("\n\n") + "\n\n(Relis avec section = mot-clé du titre, ou « tout » ; ou `chercher` = mots-clés dans toutes les fiches.)";
  }
  if (/^tout$/i.test(section)) return files.map((f) => `### ${f}\n${read(f)}`).join("\n\n");
  const k = norm(section);
  const want = files.flatMap((f) => sections(read(f)).slice(1).filter((p) => norm(titleOf(p)).includes(k)).map((p) => `[${f}]\n${p}`));
  if (want.length) return want.join("\n\n");
  // pas dans les titres : cherche dans le texte de ces fiches
  const inText = files.flatMap((f) => sections(read(f)).slice(1).filter((p) => norm(p).includes(k)).map((p) => `[${f}]\n${p}`));
  return inText.length ? inText.slice(0, 6).join("\n\n")
    : `Aucune section ne contient « ${section} ». Sections : ${files.map((f) => `${f} : ${sections(read(f)).slice(1).map(titleOf).join(" | ")}`).join(" ; ")}`;
}

export const knowledgeFiles = allFiles;
