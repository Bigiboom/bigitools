// Noms français des salles que portent les cartes de marche (areaNames, en anglais) : addon/BigiTools/Salles.lua.
// Le jeu dit dans quelle salle est le personnage ; la carte sait à quel étage est cette salle.
// Usage : node engine/tools/salles-nav.mjs            (tables du jeu lues sur wago.tools, produit « wowf » ; à relancer après cartes-nav.mjs)
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const DATA = new URL("../data/nav3d/", import.meta.url), SORTIE = fileURLToPath(new URL("../../addon/BigiTools/Salles.lua", import.meta.url));
// lecture d'une table : lignes { colonne: valeur }, guillemets doublés compris
function lignes(t) {
  const out = []; let champ = "", l = [], q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c !== '"') champ += c; else if (t[i + 1] === '"') { champ += c; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ",") { l.push(champ); champ = ""; }
    else if (c === "\n") { l.push(champ.replace(/\r$/, "")); out.push(l); l = []; champ = ""; }
    else champ += c;
  }
  if (champ || l.length) { l.push(champ); out.push(l); }
  const [tete, ...r] = out;
  return new Map(r.filter((x) => x.length === tete.length).map((x) => { const o = Object.fromEntries(tete.map((k, i) => [k, x[i]])); return [o.ID, o]; }));
}
async function table(nom, langue) {
  const r = await fetch(`https://wago.tools/db2/${nom}/csv?product=wowf&locale=${langue}`, { headers: { "User-Agent": "bigitools-local/0.1" } });
  if (!r.ok) throw new Error(`${nom} ${langue} : ${r.status}`);
  return lignes(await r.text());
}
const [Wf, We, Af, Ae] = await Promise.all([table("WMOAreaTable", "frFR"), table("WMOAreaTable", "enUS"), table("AreaTable", "frFR"), table("AreaTable", "enUS")]);
const parNom = new Map();
for (const [id, a] of Ae) if (!parNom.has(a.AreaName_lang)) parNom.set(a.AreaName_lang, Af.get(id)?.AreaName_lang);
const sens = new Map(), absents = new Set();
for (const f of fs.readdirSync(DATA).filter((x) => /^Nav\d+\.lua$/.test(x))) {
  const t = fs.readFileSync(new URL(f, DATA), "utf8"), bloc = t.slice(t.indexOf("areaNames"));
  for (const [, id, brut] of bloc.slice(0, bloc.indexOf("}")).matchAll(/\[(\d+)\]\s*=\s*"((?:[^"\\]|\\.)*)"/g)) {
    const en = brut.replace(/\\(.)/g, "$1"), w = Wf.get(id);
    let fr = w && We.get(id)?.AreaName_lang === en ? w.AreaName_lang : "";
    if (!fr && w && Ae.get(w.AreaTableID)?.AreaName_lang === en) fr = Af.get(w.AreaTableID)?.AreaName_lang;
    fr ||= parNom.get(en);
    if (!fr) absents.add(en); else if (fr !== en) { if (!sens.has(fr)) sens.set(fr, new Set()); sens.get(fr).add(en); }
  }
}
if (sens.size < 300) throw new Error(`trop peu de noms (${sens.size}) : le format des cartes ou des tables a changé`);
const q = (s) => JSON.stringify(s);
const doubles = [...sens].filter(([, e]) => e.size > 1);
fs.writeFileSync(SORTIE, `-- Écrit par engine/tools/salles-nav.mjs. Noms des salles dans le jeu français -> noms portés par les cartes de marche (en anglais).
-- Sert à reconnaître l'étage du joueur (Nav.lua). Autre langue que le français ou l'anglais : pas de nom reconnu, l'étage se déduit des pas.
local _, ns = ...
ns.salles = {
${[...sens].filter(([, e]) => e.size === 1).sort((a, b) => a[0].localeCompare(b[0], "fr")).map(([f, e]) => `[${q(f)}]=${q([...e][0])},`).join("\n")}
}
`);
console.log(`${sens.size - doubles.length} noms écrits ; ambigus laissés : ${doubles.map(([f, e]) => `${f} (${[...e].join(", ")})`).join(" ; ") || "aucun"} ; sans traduction : ${[...absents].join(", ") || "aucun"}`);
