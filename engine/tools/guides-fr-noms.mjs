// Complète engine/data/guides/fr.json : noms anglais restés dans les textes déjà traduits (lieux, quêtes, objets, PNJ, sorts) et
// tournures simples jamais traduites. Phrases entières : tools/guides-fr-phrases.json.
// Usage : node engine/tools/guides-fr-noms.mjs [--ecrire]   sans --ecrire : affiche seulement ce qui reste en anglais
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), GD = path.join(ROOT, "engine/data/guides");
const { noms, sorts, phrases } = JSON.parse(fs.readFileSync(path.join(HERE, "guides-fr-phrases.json"), "utf8"));
const FR = JSON.parse(fs.readFileSync(path.join(GD, "fr.json"), "utf8"));
const G = new DatabaseSync(path.join(ROOT, "data/game.db"), { readOnly: true });
const E = await import("../src/guides.js");

// noms du jeu de deux mots ou plus : anglais -> repère (le moteur y met le nom français)
const NAMES = new Map();
const plural = (n) => [n.replace(/^(\w+)( of | from )/, "$1s$2"), n.replace(/^(\w+[^s])$/, "$1s"), `${n}s`];
for (const [kind, sql] of [["quest", "SELECT id, name, name_en FROM quest WHERE name <> name_en"], ["npc", "SELECT id, name, name_en FROM npc WHERE name <> name_en"], ["item", "SELECT id, name, name_en FROM item WHERE name <> name_en AND name NOT LIKE '[%'"]])
  for (const r of G.prepare(sql).all()) {
    if (!/^[A-Z"].*\s/.test(r.name_en || "") || r.name_en.length < 8 || /^(The|A) \w{1,5}$/.test(r.name_en)) continue;
    const v = kind === "quest" ? `« {quest:${r.id}} »` : `{${kind}:${r.id}}`;
    for (const f of kind === "quest" ? [r.name_en] : [r.name_en, ...plural(r.name_en)]) if (!NAMES.has(f)) NAMES.set(f, v);
  }
const itemAny = (n) => { const r = G.prepare("SELECT id FROM item WHERE name_en = ?1 OR name = ?1").get(n); return r ? `{item:${r.id}}` : null; };
const itemId = (n) => { for (const x of [n, n.replace(/s$/, ""), n.replace(/^(\w+)s( of )/, "$1$2")]) { const r = G.prepare("SELECT id FROM item WHERE name_en = ? COLLATE NOCASE AND name <> name_en AND name NOT LIKE '[%'").get(x); if (r) return `{item:${r.id}}`; } return null; };
const npcTok = (n) => { const r = G.prepare("SELECT id FROM npc WHERE name_en = ?").get(n); return r ? `{npc:${r.id}}` : n; };

// lieux : article accordé ; « dans the Cradle », « au Temple of the Moon », « de Cleft of Shadow »
const ART = { m: ["le ", "du ", "au "], f: ["la ", "de la ", "à la "], e: ["l'", "de l'", "à l'"], p: ["les ", "des ", "aux "] };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PLACES = Object.entries(noms).filter(([, v]) => v).sort((a, b) => b[0].length - a[0].length).map(([en, v]) => {
  const m = /^([mfep]):(.*)$/.exec(v), fr = m ? m[2] : v, art = m ? ART[m[1]] : null;
  const re = new RegExp(`(?<![\\p{L}\\[])((?:de|du|des|à|au|aux)\\s+)?((?:the|The|le|la|les|l'|Le|La|Les)\\s*)?${esc(en.replace(/^[Tt]he /, ""))}(?![\\p{L}'’])`, "gu");
  return (t) => t.replace(re, (all, p, a, at) => {
    if (!art) return `${p || ""}${fr}`;
    const w = p && /^d/.test(p) ? 1 : p ? 2 : 0;
    const out = art[w] + fr;
    return at === 0 ? out[0].toUpperCase() + out.slice(1) : out;
  });
});
function names(t) {
  let o = t;
  o = o.replace(/\[([^\][{}]+)\]/g, (all, n) => (sorts[n] ? `[${sorts[n]}]` : itemId(n) || all));
  // suites de mots à majuscule : la plus longue qui est un nom du jeu
  const W = o.split(/(\s+)/);
  for (let i = 0; i < W.length; i += 2) {
    if (!/^[("«]?[A-Z]/.test(W[i])) continue;
    for (let n = 7; n >= 2; n--) {
      const seg = W.slice(i, i + n * 2 - 1).join(""), m = /^([("«]?)(.+?)([.,;:!?)»"]*)$/.exec(seg), v = m && NAMES.get(m[2]);
      if (!v) continue;
      const quoted = i >= 2 && W[i - 2] === "«";
      W.splice(i, n * 2 - 1, m[1] + (quoted ? v.replace(/^« | »$/g, "") : v) + m[3]);
      break;
    }
  }
  o = W.join("");
  for (const f of PLACES) o = f(o);
  return o;
}
// tournures jamais traduites
const place = (x) => x.replace(/^(the )?Crossroads$/i, "la Croisée").replace(/^the /, "");
const verb = { Craft: "Fabriquer", Get: "Ramasser", Buy: "Acheter", Cook: "Cuisiner", Smelt: "Fondre" };
const RULES = [
  [/^Fly to ((?:the )?(?:\{[a-z]+:\d+\}|[^.:,{])+?) from ((?:\{[a-z]+:\d+\}|[^.:,{])+)$/, (m) => `Prendre le vol pour ${place(m[1])} depuis ${m[2]}`],
  [/^Fly to ((?:the )?(?:\{[a-z]+:\d+\}|[^.:,{])+?): (\{[a-z]+:\d+\})(?: and (\{[a-z]+:\d+\}))?$/, (m) => `Prendre le vol pour ${place(m[1])} : ${[m[2], m[3]].filter(Boolean).map((x) => (/quest/.test(x) ? `« ${x} »` : x)).join(" et ")}`],
  [/^Fly to ((?:the )?(?:\{[a-z]+:\d+\}|[^.:,{])+)$/, (m) => `Prendre le vol pour ${place(m[1])}`],
  [/^Accept (\{quest:\d+\})(.*)$/, (m) => `Prendre « ${m[1]} »${m[2]}`],
  [/^(?:Talk to|Speak with) (?:the )?(\{(?:npc|object|quest):\d+\})$/i, (m) => `Parler à ${m[1]}`],
  [/^Talk to (.+?)\. Buy (?:an? )?\[([^\]]+)\] from (?:him|her)\.?$/, (m) => { const it = itemId(m[2]) || itemAny(m[2]); return it && `Acheter ${it} auprès de ${npcTok(m[1])}`; }],
  [/^Talk to (.+?) inside (down|up)stairs$/, (m) => `Parler à ${npcTok(m[1])}, à l'intérieur, ${m[2] === "up" ? "à l'étage" : "en bas"}`],
  [/^(Craft|Get|Buy|Cook) (\d+) ([A-Z][\w' ]+?)( until (\{skill:\d+\}) (\d+))?$/, (m) => { const it = itemId(m[3]); return it && `${verb[m[1]]} ${m[2]} × ${it}${m[4] ? ` jusqu'à ${m[5]} ${m[6]}` : ""}`; }],
  [/^Mine Iron, Gold and Mithril until (.+)$/, (m) => `Miner le fer, l'or et le mithril jusqu'à ${m[1]}`],
  [/^Mine Chunk of Amber and Copper until (.+)$/, (m) => `Miner l'ambre et le cuivre jusqu'à ${m[1]}`],
  [/^Mine Chunk of Amber and Copper Ore until (.+)$/, (m) => `Miner l'ambre et le cuivre jusqu'à ${m[1]}`],
  [/^Taught at (\{skill:\d+\}) (\d+), earlier in the guide\.$/, (m) => `Appris à ${m[1]} ${m[2]}, plus tôt dans le guide.`],
  [/^For (\d+) (\{item:\d+\})\.$/, (m) => `Pour ${m[1]} × ${m[2]}.`],
  [/^The next crafts need (\{skill:\d+\}) (\d+)\.$/, (m) => `Les fabrications suivantes demandent ${m[1]} ${m[2]}.`],
];
const fixed = (en) => { if (phrases[en]) return phrases[en]; for (const [re, f] of RULES) { const m = re.exec(en), r = m && f(m); if (r) return r; } return null; };

const ENGLISH = /(?<![\p{L}'’])(the|your|you|and|with|from|until|of|into|then|them|their|buy|talk|speak|fly|turn in|accept|taught|this|here|while|him|her|is|are|has|have|by)(?![\p{L}'’])/iu;
export const leftEnglish = (t) => ENGLISH.test(String(t || "").replace(/«[^»]*»/g, "").replace(/Season of Discovery|PvP|The Blue Recluse|The Slaughtered Lamb|Pig and Whistle|Hand of|Kirin Tor/g, ""));
const write = process.argv.includes("--ecrire");
let changed = 0;
const left = [], done = new Set();
const { fill, simpleFr, guide } = E.__plan;
const objs = new Map();
for (const { id } of E.catalog()) {
  let g; try { g = guide(id); } catch { continue; }
  if (!g) continue;
  for (const s of g.steps) for (const [t, f] of [[s.title, fill], [s.note, fill], ...(s.notes || []).filter((n) => !n.tip).map((n) => [n.text, simpleFr]), ...s.actions.map((a) => [a.note, fill])]) {
    if (!t || typeof t !== "string") continue;
    const k = (f === fill ? "f" : "s") + t;
    if (done.has(k)) continue;
    done.add(k);
    for (const m of t.matchAll(/\{object:(\d+)\}/g)) objs.set(Number(m[1]), g.names?.[`object:${m[1]}`]);
    const cur = f(t, g);
    if (!cur) continue;
    const next = fixed(t) || (FR[t] ? names(FR[t]) : null);
    if (next && next !== FR[t]) { changed++; FR[t] = next; }
    const shown = next ? fill(next, g) : cur;
    if (leftEnglish(shown)) left.push(shown);
  }
}
// objets-lieux du guide (panneaux) sans nom français
const OF = path.join(GD, "objets-fr.json"), O = JSON.parse(fs.readFileSync(OF, "utf8"));
let no = 0;
for (const [id, en] of objs) {
  const r = G.prepare("SELECT name, name_en FROM object WHERE id = ?").get(id), n = r?.name || en, v = (!r || r.name === r.name_en) && !O[id] && (noms[n] || noms[`The ${n}`]);
  if (v) { O[id] = v.replace(/^[mfep]:/, "").replace(/^./, (c) => c.toUpperCase()); no++; }
}
if (write) { fs.writeFileSync(path.join(GD, "fr.json"), JSON.stringify(FR)); fs.writeFileSync(OF, `${JSON.stringify(O, null, 1)}\n`); }
console.log(`${changed} texte(s) et ${no} lieu(x) corrigés${write ? "" : " (essai, rien d'écrit)"} ; ${left.length} texte(s) avec de l'anglais.`);
if (process.argv.includes("--reste")) console.log(left.join("\n"));
