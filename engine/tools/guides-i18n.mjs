// Traduit en français les textes des guides (notes, titres, conseils) : engine/data/guides/fr.json  { texte anglais -> texte français }.
// 1) les noms connus (PNJ, objets, zones, lieux, quêtes) deviennent des repères « {npc:123} » : le moteur y remet le NOM FRANÇAIS DU JEU ;
// 2) le reste est traduit par Claude (modèle haiku, en lots JSON), repères conservés (vérifié) ; reprise possible (déjà traduit = gardé).
// Usage : node engine/tools/guides-i18n.mjs [--extract] [--translate N_PARALLELE] [--limit N]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const GD = path.join(ROOT, "engine/data/guides");
const OUT = path.join(GD, "fr.json");
const WORK = path.join(GD, "fr-work.json"); // textes repérés (anglais avec {repères}) en attente
const args = process.argv.slice(2);
const REDUNDANT = /^(Talk to|Speak (to|with)|Accept|Turn in|Fly to|Travel to|Go to|Enter|Head to|Run to)\b/i;

// ------------------------------------------------------------------ dictionnaire nom anglais -> repère
function dictionary(lower) {
  const G = new DatabaseSync(path.join(ROOT, "data/game.db"), { readOnly: true });
  const D = new Map();
  // un mot seul (« Vendor », « Guard ») n'est un nom propre que s'il n'apparaît jamais en minuscule dans les textes des guides
  const add = (name, tok) => {
    if (!name || name.length < 4 || /^(The|A|An)$/i.test(name)) return;
    if (!/\s/.test(name) && lower.has(name.toLowerCase())) return;
    const forms = [name, name + "s", name + "es", name.replace(/y$/, "ies"), name.replace(/fe?$/, "ves"), name.replace(/man$/, "men")];
    for (const f of forms) if (!D.has(f)) D.set(f, tok);
  };
  // noms anglais que Polestar a mis dans ses guides (PNJ, objets, lieux, zones), puis la base ; les QUÊTES en dernier :
  // un monstre qui porte le nom d'une quête (« Winterfall Runners ») reste un monstre
  const psNames = [];
  for (const f of fs.readdirSync(path.join(GD, "polestar")).filter((f) => f.startsWith("ps-"))) {
    const g = JSON.parse(fs.readFileSync(path.join(GD, "polestar", f), "utf8"));
    for (const [k, v] of Object.entries(g.names || {})) { const [kind, id] = k.split(":"); psNames.push([kind, id, v]); }
  }
  for (const [kind, id, v] of psNames) if (["npc", "item", "area", "zone", "object"].includes(kind)) add(v, `{${kind}:${id}}`);
  for (const r of G.prepare("SELECT id, name_en FROM npc WHERE name_en IS NOT NULL").all()) add(r.name_en, `{npc:${r.id}}`);
  for (const r of G.prepare("SELECT id, name_en FROM item WHERE name_en IS NOT NULL AND quality > 0").all()) add(r.name_en, `{item:${r.id}}`);
  for (const [kind, id, v] of psNames) if (kind === "quest") add(v, `{${kind}:${id}}`);
  return D;
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function tokenizer(D) {
  const names = [...D.keys()].sort((a, b) => b.length - a.length);
  // une expression par paquet de 3 000 noms (les plus longs d'abord) : « Mottled Boar » avant « Boar »
  const res = [];
  for (let i = 0; i < names.length; i += 3000) res.push(new RegExp(`(?<![\\w{'])(?:${names.slice(i, i + 3000).map(esc).join("|")})(?![\\w}'])`, "g"));
  return (text) => {
    let t = text.replace(/\[([^\]]{3,60})\]/g, (m, n) => D.get(n) || m); // [Objet] des notes RestedXP
    for (const re of res) t = t.replace(re, (m) => D.get(m) || m);
    return t.replace(/\[(\{\w+:\d+\})\]/g, "$1");
  };
}

// ------------------------------------------------------------------ extraction des textes
function walkTexts(put) {
  for (const src of ["rxp", "polestar"]) {
    for (const f of fs.readdirSync(path.join(GD, src)).filter((f) => f.endsWith(".json") && f !== "index.json")) {
      const g = JSON.parse(fs.readFileSync(path.join(GD, src, f), "utf8"));
      if (src === "polestar") { put(g.title); put(g.why); }
      for (const s of g.steps) {
        put(s.title); put(s.note);
        for (const n of s.notes || []) put(n.text);
        for (const a of s.actions) { put(a.note); if ((src === "polestar" || a.t === "skill") && typeof a.text === "string") put(a.text); } // RXP : seul le texte « métier » est affiché tel quel
      }
    }
  }
}
function extract() {
  // 1er passage : les textes ; mots écrits en minuscule quelque part (pour ne pas prendre « vendor » pour un PNJ)
  const raw = new Set();
  const put0 = (t) => { if (t && typeof t === "string" && t.length >= 3 && !REDUNDANT.test(t)) raw.add(t); };
  walkTexts(put0);
  const lower = new Set();
  for (const t of raw) for (const w of t.match(/\b[a-z][a-z'-]+\b/g) || []) lower.add(w);
  const D = dictionary(lower), tok = tokenizer(D);
  const texts = new Map(); // original -> repéré
  for (const t of raw) texts.set(t, tok(t));
  const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const todo = [...texts].filter(([o]) => !done[o]).map(([o, t]) => ({ o, t }));
  fs.writeFileSync(WORK, JSON.stringify(todo));
  console.log(`${texts.size} textes, ${todo.length} à traduire (${todo.reduce((n, x) => n + x.t.length, 0)} caractères), dictionnaire ${D.size} noms`);
}

// ------------------------------------------------------------------ traduction (claude -p, modèle haiku)
const CLAUDE = process.env.CLAUDE_BIN || path.join(os.homedir(), ".local/bin/claude.exe");
const PROMPT = `Tu traduis des textes de guides du jeu World of Warcraft (version Forever, client Classic) de l'anglais vers le français, pour des joueurs français.
Règles :
- Garde EXACTEMENT les repères entre accolades ({npc:123}, {item:45}, {zone:1411}, {area:362}, {quest:788}, {object:5}, {spell:9}, {skill:186}) : ils seront remplacés par les noms français du jeu. Ne les traduis pas, ne les modifie pas, ne les supprime pas.
- Tutoiement, phrases courtes et directes, vocabulaire des joueurs français de WoW : « rends la quête », « prends la quête », « tue », « ramasse », « butin », « pierre de foyer », « point de vol », « maître de classe », « grind » -> « tue des monstres », « vendor trash » -> « objets gris à revendre », « AoE », « pull », « aggro », « mob » -> « monstre ».
- Les noms propres restés en anglais (personnages, lieux, objets non repérés) : garde-les tels quels.
- Traduis TOUT : chaque phrase de chaque texte, sans en sauter ni en résumer aucune.
- Argent : copper -> pc, silver -> pa, gold -> po (« 10 copper » -> « 10 pc »).
- Ne rajoute rien, ne commente pas.
Réponds UNIQUEMENT par un tableau JSON de chaînes, dans le même ordre et de la même longueur que l'entrée.`;
function callClaude(input) {
  return new Promise((resolve, reject) => {
    const p = spawn(CLAUDE, ["-p", "--model", "haiku", "--output-format", "json", "--setting-sources", "", "--disable-slash-commands", "--tools", "", "--max-turns", "1"],
      { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => { try { const j = JSON.parse(out); resolve(j.result); } catch { reject(new Error(`claude ${code}: ${err.slice(-300)} ${out.slice(0, 300)}`)); } });
    p.stdin.end(`${PROMPT}\n\nEntrée :\n${JSON.stringify(input)}`);
  });
}
const toks = (s) => (s.match(/\{\w+:\d+\}/g) || []).sort().join(",");
async function translate(par = 3, limit = Infinity) {
  const todo = JSON.parse(fs.readFileSync(WORK, "utf8")).slice(0, limit);
  const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const batches = [];
  let cur = [], size = 0;
  for (const x of todo) { if (done[x.o]) continue; cur.push(x); size += x.t.length; if (cur.length >= 60 || size > 7000) { batches.push(cur); cur = []; size = 0; } }
  if (cur.length) batches.push(cur);
  console.log(`${batches.length} lots`);
  let k = 0, ok = 0, bad = 0;
  // Windows : le renommage échoue si quelqu'un lit le fichier à ce moment-là (EPERM) -> on réessaie, puis écriture directe
  const saveAll = () => {
    const tmp = OUT + ".tmp", data = JSON.stringify(done);
    fs.writeFileSync(tmp, data);
    for (let i = 0; i < 5; i++) { try { fs.renameSync(tmp, OUT); return; } catch { const t = Date.now(); while (Date.now() - t < 200) { /* attente courte */ } } }
    try { fs.writeFileSync(OUT, data); fs.rmSync(tmp, { force: true }); } catch (e) { console.log("écriture de fr.json impossible pour l'instant :", e.code); }
  };
  async function worker() {
    while (k < batches.length) {
      const b = batches[k++];
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await callClaude(b.map((x) => x.t));
          const arr = JSON.parse(String(res).replace(/^```(?:json)?\s*|\s*```$/g, ""));
          if (!Array.isArray(arr) || arr.length !== b.length) throw new Error("longueur");
          b.forEach((x, i) => { if (typeof arr[i] === "string" && toks(arr[i]) === toks(x.t)) { done[x.o] = arr[i]; ok++; } else bad++; });
          break;
        } catch (e) { if (attempt) { bad += b.length; console.log("lot raté", e.message.slice(0, 160)); } }
      }
      saveAll();
      if (k % 10 === 0) console.log(`${k}/${batches.length} lots, ${ok} traduits, ${bad} refusés`);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  saveAll();
  console.log(`fini : ${ok} traduits, ${bad} refusés (repères perdus ou réponse illisible : à relancer)`);
}

// repères corrigés dans les traductions existantes : pour chaque texte, ancien repérage -> nouveau, repère par repère
function retoken() {
  const work = JSON.parse(fs.readFileSync(WORK, "utf8")); // repérage d'origine
  const done = JSON.parse(fs.readFileSync(OUT, "utf8"));
  const raw = new Set(Object.keys(done));
  const lower = new Set();
  for (const t of raw) for (const w of t.match(/\b[a-z][a-z'-]+\b/g) || []) lower.add(w);
  const tok = tokenizer(dictionary(lower));
  let fixed = 0;
  for (const { o, t } of work) {
    if (!done[o]) continue;
    const a = t.match(/\{\w+:\d+\}/g) || [], b = tok(o).match(/\{\w+:\d+\}/g) || [];
    if (a.length !== b.length || a.every((x, k) => x === b[k])) continue;
    const map = new Map();
    let ok = true;
    a.forEach((x, k) => { if (map.has(x) && map.get(x) !== b[k]) ok = false; map.set(x, b[k]); });
    if (!ok) continue;
    done[o] = done[o].replace(/\{\w+:\d+\}/g, (x) => map.get(x) || x);
    fixed++;
  }
  fs.writeFileSync(OUT, JSON.stringify(done));
  console.log(`${fixed} traductions aux repères corrigés`);
}
if (args.includes("--retoken")) retoken();
if (args.includes("--extract")) extract();
if (args.includes("--translate")) await translate(Number(args[args.indexOf("--translate") + 1]) || 3, args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : Infinity);
