// Convertit un guide RestedXP (format texte de l'addon RXPGuides) en étapes pour le suiveur de BigiTools.
// Les guides RestedXP sont sous licence CC BY-NC-SA 4.0 : le résultat (engine/data/guides) l'est aussi (voir LICENSE et
// README de ce dossier). Usage : node engine/tools/rxp2json.mjs <fichier .lua> "<#name du guide>" <id> <sortie.json>
import fs from "node:fs";

import { pathToFileURL } from "node:url";

// Découpe un guide (texte de l'addon) en étapes : { header, steps }
export function parseGuide(src, name) {
const start = src.indexOf(`#name ${name}\n`) >= 0 ? src.indexOf(`#name ${name}\n`) : src.indexOf(`#name ${name}\r\n`);
if (start < 0) throw new Error(`Guide introuvable : ${name}`);
const end = src.indexOf("]]", start);
const body = src.slice(start, end).replace(/\r\n/g, "\n");
const clean = (s) => s.replace(/\|c[A-Za-z0-9_]+/g, "").replace(/\|r/g, "").replace(/\|T[^|]*\|t/g, "").replace(/\s+/g, " ").trim();
// condition « << Orc/Troll », « << !Warrior » : liste de jetons ; une étape ou une ligne ne vaut que pour ces classes / races
// espace = ET, « / » = OU : « Troll Warrior » = troll ET guerrier ; « Warrior/Shaman » = guerrier OU chaman
const FIX = { Maget: "Mage" }; // fautes de frappe du guide
const cond = (s) => (s && s.trim() ? s.trim().split(/\s+/).map((g) => g.split("/").filter(Boolean).map((t) => t.replace(/^(!?)(\w+)$/, (_, n, w) => n + (FIX[w] || w)))) : null);
const splitCond = (line) => { const i = line.indexOf("<<"); return i < 0 ? [line, null] : [line.slice(0, i), cond(line.slice(i + 2))]; };

const header = {};
for (const l of body.split("\n\nstep")[0].split("\n")) { const m = /^#(\w+)\s+(.*)$/.exec(l.trim()); if (m) header[m[1]] = m[2].trim(); }
const steps = [];
for (const block of body.split(/\nstep/).slice(1)) {
  const lines = block.split("\n");
  const [, stepCond] = splitCond(lines[0]);
  const st = { cond: stepCond, gotos: [], actions: [], notes: [] };
  for (const raw of lines.slice(1)) {
    const t = raw.trim();
    if (!t || t.startsWith("--")) continue;
    const [line, c] = splitCond(t);
    let m;
    if ((m = /^#completewith\s+(.*)$/.exec(line))) st.completewith = m[1].trim();
    else if ((m = /^#label\s+(.*)$/.exec(line))) st.label = m[1].trim();
    else if (line.startsWith("#")) continue;
    else if ((m = /^\.goto\s+(\d+)(?:\/(\d+))?,\s*([-\d.]+),\s*([-\d.]+)(?:,\s*([\d.]+))?(?:,\s*(\d))?/.exec(line))) {
      // « carte/continent, Y, X » : position du monde du jeu (X vers le nord, Y vers l'ouest, en mètres) ; rayon ; 0 = point de passage
      // continent : 0 = royaumes de l'Est, 1 = Kalimdor
      st.gotos.push({ map: Number(m[1]), cont: m[2] != null ? Number(m[2]) : null, Y: Number(m[3]), X: Number(m[4]), r: m[5] ? Number(m[5]) : null, pass: m[6] === "0" || m[5] === "0", cond: c });
    } else if ((m = /^\.(\w+)\s*(.*)$/.exec(line))) {
      const [, kind, rest] = m, [args, label] = rest.split(">>").map((x) => x && x.trim());
      const a = { t: kind, cond: c };
      const nums = (args || "").split(/[,\s]+/).filter((x) => /^-?[\d.]+$/.test(x)).map(Number);
      if (["accept", "turnin", "abandon"].includes(kind)) a.id = nums[0];
      else if (kind === "complete") { a.id = nums[0]; a.obj = nums[1] || 1; }
      else if (kind === "xp") { // « 4+1720 » : niveau 4 et 1 720 points d'XP ; « <4,1 » : seulement en dessous du niveau 4
        const x = /^(<)?\s*([\d.]+)(?:\s*\+\s*(\d+))?/.exec((args || "").trim()) || [];
        a.level = Number(x[2]); a.plus = x[3] ? Number(x[3]) : 0; if (x[1]) a.below = true;
      }
      else if (kind === "train") a.spell = nums[0];
      else if (kind === "money") { a.op = (args || "").trim()[0]; a.gold = Number((args || "").replace(/[<>=\s]/g, "")); }
      else if (kind === "collect") { a.item = nums[0]; a.count = nums[1] || 1; a.quest = nums[2] || null; }
      else if (kind === "itemcount") { a.item = nums[0]; a.count = nums[1] ?? 1; }
      else if (["isOnQuest", "isQuestTurnedIn", "isQuestComplete", "isQuestAvailable"].includes(kind)) a.ids = nums;
      else if (["use", "itemStat"].includes(kind)) a.item = nums[0];
      else if (["target", "mob", "unitscan"].includes(kind)) a.name = (args || "").replace(/:.*$/, "").replace(/^\+/, "").trim();
      else if (kind === "skill") a.args = args;
      if (label) a.label_en = clean(label);
      st.actions.push(a);
    } else if (line.startsWith(">>") || line.startsWith("+")) {
      const text = clean(line.replace(/^(>>|\+)/, ""));
      st.notes.push(text);
      // « …until you have 10 copper worth… » (par classe) : le vrai montant voulu ; le code du guide (.money >0.01 = 1 pa) le contredit
      const m2 = /(\d+)\s*copper/i.exec(text);
      if (m2) (st.copper ||= []).push({ cond: c, copper: Number(m2[1]) });
    }
  }
  steps.push(st);
}
// montants des notes appliqués à la condition d'argent de l'étape et des suivantes (même valeur), le temps de quelques étapes
for (let i = 0; i < steps.length; i++) {
  if (!steps[i].copper) continue;
  const gold = steps[i].actions.find((a) => a.t === "money")?.gold;
  for (let j = i; j < Math.min(steps.length, i + 6); j++) {
    for (const a of steps[j].actions) if (a.t === "money" && a.op === ">" && (gold == null || a.gold === gold)) a.byClass = steps[i].copper;
    if (j > i && steps[j].copper) break;
  }
}
return { header, steps };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
const [file, name, id, outFile] = process.argv.slice(2);
const { header, steps } = parseGuide(fs.readFileSync(file, "utf8"), name);
const out = {
  id, name, next: header.next || null, faction: /\(H\)/.test(header.group || "") ? "Horde" : /\(A\)/.test(header.group || "") ? "Alliance" : null,
  source: "RestedXP (RXPGuides), guide « " + name + " » ; licence CC BY-NC-SA 4.0 ; converti et modifié pour BigiTools",
  steps,
};
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(`${steps.length} étapes, ${steps.reduce((n, s) => n + s.actions.length, 0)} actions, ${steps.reduce((n, s) => n + s.gotos.length, 0)} destinations -> ${outFile}`);
}
