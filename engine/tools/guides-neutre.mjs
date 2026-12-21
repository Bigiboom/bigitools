// Passe les traductions des guides (engine/data/guides/fr.json) au ton neutre : infinitif, sans tutoiement.
// Lots envoyés à `claude -p --model haiku` ; chaque réponse est vérifiée (repères {…}, nombres, crochets, plus de tutoiement), sinon rejetée.
// Avancement gardé dans un fichier de travail (reprise possible).
// Usage : node engine/tools/guides-neutre.mjs --run|--list|--recheck|--write [--limit N] [--par 4] [--work fichier.json] [--retry] [--write] [--list]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FR = path.resolve(HERE, "../data/guides/fr.json");
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const WORK = opt("--work", path.join(os.tmpdir(), "guides-neutre-work.json"));

// impératifs tutoyés relevés dans fr.json ; les mots ambigus (Garde, Mine, Entre, Note…) ne servent qu'à la sélection
const IMP = "Vaincs|Tue|Ramasse|Achète|Utilise|Clique|Fais|Retourne|Prends|Fabrique|Apprends|Chevauche|Suis|Va|Vas|Apporte|Ouvre|Rends|Récupère|Équipe|Déséquipe|Saute|Termine|Finis|Assure|Escorte|Vole|Récolte|Pille|Monte|Choisis|Parle|Laisse|Commence|Reviens|Obtiens|Continue|Essaie|Attire|Attends|Regarde|Traverse|Sois|Nettoie|Descends|Évite|Cherche|Remonte|Nage|Sors|Dépèce|Trouve|Quitte|Sélectionne|Pense|Dirige|Remets|Surveille|Abandonne|Grimpe|Vérifie|Atteins|Renvoie|Entraîne|Donne|Repars|Ignore|Redescends|Tiens|Kite|Cours|Loote|Priorise|Repasse|Écorche|Fuis|Crée|Fouille|Demande|Dégage|Dépose|Remplis|Écoute|Concentre|Mets|Apprivoise|Soigne|Reparle|Libère|Longe|Lie|Achète|Vends|Revends|Jette|Détruis|Accepte|Prépare|Fonds|Combats|Tire|Attaque|Recommence|Recule|Avance|Tourne|Suis|Rejoins|Rentre|Arrête|Profite|Contourne|Approche|Rapproche|Éloigne|Installe|Active|Désactive|Ramène|Emmène|Apporte|Garde|Oublie|Retiens|Dis|Lis|Écris|Relis|Mange|Bois|Pose|Allume|Place|Invoque|Lance|Interagis|Rapporte|Monte|Envole|Dépêche|Décale|Repère|Patiente|Pêche|Cuisine|Mine|Entre|Reste|Passe|Note|Calcule|Compte|Compare|Dépense|Économise|Gagne|Grind|Farm|Farme|Pull|Tank|Soigne|Dps|Bouge|Cible|Marque|Inflige|Esquive|Vise";
const AMBIG = new Set(["Invoque", "Soigne", "Repère", "Approche", "Inflige", "Attaque", "Esquive", "Active", "Avance", "Vise", "Garde", "Mine", "Entre", "Reste", "Passe", "Note", "Place", "Pêche", "Cuisine", "Lance", "Marque", "Cible", "Compte", "Tank", "Dps", "Pull", "Farm", "Grind", "Combats", "Tire", "Pose", "Bois", "Fonds"]);
const START = String.raw`(?:^|[.!?:;]\s+|[(«"]\s*|\n\s*|\b(?:puis|et|ou|ensuite|alors|sinon|mais)\s+|,\s+)`;
const HYPH = String.raw`(?:-(?:toi|moi|le|la|les|lui|leur|en|y|t'en|t’en))?`;
const impRe = (words) => new RegExp(`${START}(${words.join("|")})${HYPH}(?![\\wà-ÿ'’-])`, "iu");
const ALL = [...new Set(IMP.split("|"))];
const SURE = ALL.filter((w) => !AMBIG.has(w));
const RE_SEL_IMP = impRe(ALL);
// contrôle : impératif en début de phrase ; après « et / puis / , » seulement les formes en -s (« et prends »), jamais une 3e personne (« et renvoie »)
const STRICT = String.raw`(?:^|[.!?:;]\s+|\(\s*|\n\s*)`;
const AFTER = String.raw`(?:\b(?:puis|et|ou|ensuite|alors|sinon|mais)\s+|,\s+)`;
const RE_IMP = new RegExp(`(?:${STRICT}(?:${SURE.join("|")})|${AFTER}(?:${SURE.filter((w) => /s$/.test(w)).join("|")}))${HYPH}(?![\\wà-ÿ'’-])`, "iu");
const RE_NEG_IMP = new RegExp(`${STRICT}(?:ne\\s+|n['’])(?:${SURE.join("|")})\\s`, "iu");
const RE_PRON = /(?<![\wà-ÿ'’-])(tu|toi|ton|ta|tes|te|tien|tienne|tiens)(?![\wà-ÿ'’-])/iu;
const RE_T = /(?<![\wà-ÿ-])t['’](?=[a-zà-ÿh])/iu;
const RE_HYPH = /[a-zà-ÿ]-(toi|moi|le|la|les|lui|leur)(?![\wà-ÿ'’-])/iu;
const RE_VOUS = /(?<![\wà-ÿ-])(vous|votre|vos)(?![\wà-ÿ])/iu;
const RE_EZ = new RegExp(`${START}(?!Chez\\b|Assez\\b)([A-ZÀ-Ý][a-zà-ÿ]+ez)(?![\\wà-ÿ])`, "u");

const RE_NEG = /(?<![\wà-ÿ])(?:ne\s+|n['’])(?!(?:[a-zà-ÿ]+(?:er|ir|re|oir|ent))\b)[a-zà-ÿ]+\s+(?:pas|jamais|plus|rien|aucun|aucune)\b/iu;
const RE_EZ_ANY = /(?<![\wà-ÿ-])(?!(?:chez|assez|nez|rez)\b)[a-zà-ÿ]{3,}ez(?![\wà-ÿ-])/iu;
const sel = (v) => typeof v === "string" && (RE_PRON.test(v) || RE_T.test(v) || RE_SEL_IMP.test(v) || RE_HYPH.test(v) || RE_NEG.test(v) || RE_EZ_ANY.test(v) || RE_VOUS.test(v) || /^(Vaincs|Smelt)\b/.test(v));
export function tutoie(v0) {
  const v = v0.replace(/«[^»]*»/g, "« »").replace(/(^|\s)\/\S+/g, "$1").replace(/\b(Escorte|Monte) (de|du|et)\b/giu, ""); // répliques citées et commandes (/allonge-toi) : texte du jeu
  for (const [n, re] of [["ne … pas", RE_NEG_IMP], ["pronom", RE_PRON], ["t'", RE_T], ["impératif", RE_IMP], ["impératif-", RE_HYPH], ["vous", RE_VOUS], ["-ez", RE_EZ_ANY]]) {
    const m = v.match(re); if (m) return `${n} « ${m[0].trim()} »`;
  }
  return null;
}
const bag = (s, re) => (s.match(re) || []).sort().join("|");
function check(before, after) {
  if (typeof after !== "string" || !after.trim()) return "vide";
  if (bag(before, /\{[^}]*\}/g) !== bag(after, /\{[^}]*\}/g)) return "repères {…}";
  if (bag(before.replace(/\{[^}]*\}/g, ""), /\d+/g) !== bag(after.replace(/\{[^}]*\}/g, ""), /\d+/g)) return "nombres";
  if (bag(before, /\[[^\]]*\]/g) !== bag(after, /\[[^\]]*\]/g)) return "crochets";
  if (after.length > before.length * 1.6 + 20) return "trop long";
  const t = tutoie(after); if (t) return "tutoiement : " + t;
  return null;
}

const CLAUDE = process.env.CLAUDE_BIN || path.join(os.homedir(), ".local/bin/claude.exe");
const PROMPT = `Tu réécris des textes de guides du jeu World of Warcraft (en français) pour qu'ils parlent comme un logiciel professionnel : ton neutre et impersonnel, JAMAIS de tutoiement ni de vouvoiement.
Règles :
- Consignes à l'infinitif : « Tue X » -> « Tuer X » ; « Ramasse-les » -> « Les ramasser » ; « Rends la quête » -> « Rendre la quête » ; « Assure-toi que » -> « Vérifier que » ; « Ne pars pas » -> « Ne pas partir » ; « N'oublie pas de » -> « Ne pas oublier de ».
- Possessifs : « ton/ta/tes » -> article ou rien (« dans ton sac » -> « dans le sac » ; « Lie ta pierre de foyer » -> « Lier la pierre de foyer » ; « ton familier » -> « le familier »).
- Phrases avec « tu » : tournure impersonnelle ou infinitive (« Tu as 5 minutes pour » -> « 5 minutes pour » ; « si tu n'as pas assez d'argent » -> « si l'argent manque » ; « quand tu meurs » -> « à la mort du personnage » ; « Tu vas apprendre X » -> « Apprentissage de X » ; « Tu devrais choisir » -> « Choisir »). « le personnage » seulement si nécessaire.
- Aucun « tu, toi, ton, ta, tes, te, t' », aucun impératif tutoyé, aucun « vous / votre / -ez » (« Tu peux aggro » -> « Risque d'aggro », pas « Vous pouvez »).
- Garde EXACTEMENT les repères entre accolades ({npc:123}, {item:45}, {area:362}, {quest:788}…), les crochets [ … ], tous les nombres, les noms propres, la ponctuation finale. Même sens, même information, rien en plus, rien en moins, pas de commentaire.
- Pronoms à l'infinitif : « Ramasse-les » -> « Les ramasser », « Tue-le » -> « Le tuer », « Achète-lui X » -> « Lui acheter X » : JAMAIS de trait d'union après un infinitif (« Ramasser-les », « Tuer-le » sont faux). N'invente aucun repère {…} : un objet non nommé reste « l'objet ».
- Un texte déjà neutre est rendu tel quel.
Réponds UNIQUEMENT par un tableau JSON de chaînes, dans le même ordre et de la même longueur que l'entrée.`;
function callClaude(input) {
  return new Promise((resolve, reject) => {
    const p = spawn(CLAUDE, ["-p", "--model", "haiku", "--output-format", "json", "--setting-sources", "", "--disable-slash-commands", "--tools", "", "--max-turns", "1"],
      { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill(), 8 * 60 * 1000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => { clearTimeout(timer); try { resolve(JSON.parse(out).result); } catch { reject(new Error(`claude ${code}: ${err.slice(-300)} ${out.slice(0, 300)}`)); } });
    p.stdin.end(`${PROMPT}\n\nEntrée :\n${JSON.stringify(input)}`);
  });
}

const fr = JSON.parse(fs.readFileSync(FR, "utf8"));
const work = fs.existsSync(WORK) ? JSON.parse(fs.readFileSync(WORK, "utf8")) : { done: {}, rejected: {} };
const save = () => fs.writeFileSync(WORK, JSON.stringify(work, null, 1));
const keys = Object.keys(fr).filter((k) => sel(fr[k]));

if (args.includes("--list")) {
  console.log(`${keys.length} textes sélectionnés, ${Object.keys(work.done).length} convertis, ${Object.keys(work.rejected).length} rejetés`);
  for (const [k, r] of Object.entries(work.rejected)) console.log(`REJET ${r.why}\n  avant : ${fr[k]}\n  après : ${r.got}`);
} else if (args.includes("--recheck")) { // rejets relus avec le contrôle actuel (faux positifs corrigés depuis)
  let n = 0;
  for (const [k, r] of Object.entries(work.rejected)) if (k in fr && !check(fr[k], r.got)) { work.done[k] = r.got; delete work.rejected[k]; n++; }
  save();
  console.log(`${n} rejets acceptés au contrôle actuel, ${Object.keys(work.rejected).length} restent`);
} else if (args.includes("--write")) {
  let n = 0;
  for (const [k, v] of Object.entries(work.done)) if (k in fr && fr[k] !== v) { fr[k] = v; n++; }
  fs.writeFileSync(FR, JSON.stringify(fr));
  const left = Object.entries(fr).filter(([, v]) => typeof v === "string" && tutoie(v));
  console.log(`fr.json écrit : ${n} textes changés ; reste ${left.length} textes avec un marqueur de tutoiement`);
} else if (args.includes("--run")) {
  const limit = Number(opt("--limit", Infinity)), par = Number(opt("--par", 4));
  const retry = args.includes("--retry");
  const todo = keys.filter((k) => !(k in work.done) && (retry || !(k in work.rejected))).slice(0, limit);
  const batches = [];
  let cur = [], size = 0;
  for (const k of todo) { cur.push(k); size += fr[k].length; if (cur.length >= 120 || size > 9000) { batches.push(cur); cur = []; size = 0; } }
  if (cur.length) batches.push(cur);
  console.log(`${keys.length} sélectionnés, ${todo.length} à traiter, ${batches.length} lots`);
  let i = 0, ok = 0, bad = 0, n = 0;
  async function worker() {
    while (i < batches.length) {
      const b = batches[i++];
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await callClaude(b.map((k) => fr[k]));
          const arr = JSON.parse(String(res).replace(/^[\s\S]*?(\[)/, "$1").replace(/\][^\]]*$/, "]"));
          if (!Array.isArray(arr) || arr.length !== b.length) throw new Error(`longueur ${arr?.length} / ${b.length}`);
          b.forEach((k, j) => {
            const why = check(fr[k], arr[j]);
            if (why) { work.rejected[k] = { why, got: arr[j] }; bad++; } else { work.done[k] = arr[j]; delete work.rejected[k]; ok++; }
          });
          break;
        } catch (e) { if (attempt) { console.log("lot raté :", e.message.slice(0, 200)); } }
      }
      save();
      console.log(`${++n}/${batches.length} lots, ${ok} convertis, ${bad} rejetés`);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  save();
  console.log(`fini : ${ok} convertis, ${bad} rejetés`);
}
