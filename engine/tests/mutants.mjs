// Solidité des tests : on glisse UN bug à la fois dans une copie du moteur du guide (condition inversée, comparaison décalée,
// « et » changé en « ou »…) et on regarde si les tests le voient. Score = bugs attrapés / bugs glissés.
// Un bug qui passe montre où les tests sont aveugles (ou une mutation sans effet réel : à juger à la main).
// Usage : node tests/mutants.mjs [nombre=60] [graine=7]   Rapport : docs/MUTANTS.md. Ne touche jamais au vrai moteur.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENGINE = path.resolve(HERE, "..");
const ROOT = path.resolve(ENGINE, "..");
const [N = "60", SEED = "7"] = process.argv.slice(2);

// copie de travail : <tmp>/engine (src et tests copiés, données et modules en jonction) + <tmp>/data (jonction)
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-mutants-"));
const E2 = path.join(TMP, "engine");
fs.mkdirSync(E2);
for (const d of ["src", "tests", "tools"]) fs.cpSync(path.join(ENGINE, d), path.join(E2, d), { recursive: true, filter: (p) => !p.includes(`${path.sep}out${path.sep}`) && !p.endsWith(`${path.sep}out`) });
for (const f of fs.readdirSync(ENGINE)) if (/\.(mjs|js|json)$/.test(f)) fs.copyFileSync(path.join(ENGINE, f), path.join(E2, f));
for (const d of ["data", "node_modules"]) fs.symlinkSync(path.join(ENGINE, d), path.join(E2, d), "junction");
fs.symlinkSync(path.join(ROOT, "data"), path.join(TMP, "data"), "junction");
fs.mkdirSync(path.join(TMP, "docs"));

const J = [path.join(E2, "data"), path.join(E2, "node_modules"), path.join(TMP, "data")];
function nettoyer() {
  for (const j of J) try { if (fs.lstatSync(j).isSymbolicLink()) fs.unlinkSync(j); } catch { /* déjà retirée */ }
  if (J.some((j) => { try { fs.lstatSync(j); return true; } catch { return false; } })) console.log(`Jonctions encore présentes : ${TMP} laissé tel quel.`);
  else fs.rmSync(TMP, { recursive: true, force: true });
}
process.on("exit", () => { try { nettoyer(); } catch { /* rien */ } });
const SRC = path.join(E2, "src", "guides.js");
const ORIG = fs.readFileSync(SRC, "utf8");
const lines = ORIG.split("\n");
// zones mutées : la logique qui décide quoi afficher (conditions, actions, visites, état du guide)
const zone = (name) => lines.findIndex((l) => l.startsWith(name));
const ranges = [["function shown(", "function action("], ["function action(", "function nextFor("], ["function visit(", "export async function guideState("], ["export async function guideState(", "export function guideSuggest("]]
  .map(([a, b]) => [zone(a), zone(b)]).filter(([a, b]) => a >= 0 && b > a);
const OPS = [[/ === /g, " !== "], [/ !== /g, " === "], [/ >= /g, " > "], [/ <= /g, " < "], [/ > (?!=)/g, " >= "], [/ < (?!=)/g, " <= "], [/ && /g, " || "], [/ \|\| /g, " && "], [/\(!(?=[A-Za-z(])/g, "("], [/ !(?=[A-Za-z(])/g, " "]];
const sites = [];
for (const [a, b] of ranges) for (let i = a; i < b; i++) {
  const l = lines[i];
  if (/^\s*\/\//.test(l) || l.length > 400) continue; // commentaires et lignes de texte géantes
  OPS.forEach(([re, to], o) => { re.lastIndex = 0; let m; while ((m = re.exec(l))) sites.push({ i, o, at: m.index, len: m[0].length, to }); });
}
// tirage reproductible
let s = Number(SEED) >>> 0;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = [];
const pool = sites.slice();
while (pick.length < Number(N) && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);

// échantillon de guides (rapide) : 1 sur 4 de chaque catégorie, plus Hyjal
const all = ["rxp", "polestar", "bt"].flatMap((d) => { const dir = path.join(ENGINE, "data", "guides", d); return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : []; });
const sample = all.filter((id, k) => k % 4 === 0 || id === "ps-50-60-mount-hyjal");
const LIST = path.join(TMP, "liste.txt");
fs.writeFileSync(LIST, sample.join("\n"));

const run = (out) => {
  const tests = spawnSync("npm", ["test"], { cwd: E2, encoding: "utf8", timeout: 240000, shell: true });
  const testsOk = tests.status === 0;
  const c = spawnSync(process.execPath, ["--no-warnings", "tests/controle-guides.mjs", "--liste", LIST], { cwd: E2, encoding: "utf8", timeout: 600000, env: { ...process.env, BT_OUT: out } });
  const faults = Number(/(\d+) fautes/.exec(c.stdout || "")?.[1] ?? -1);
  return { testsOk, faults, ctlOk: c.status === 0 || c.status === 1 };
};
const cov = (dir) => Object.fromEntries(fs.readdirSync(dir).map((f) => { const r = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); return [r.id, r.coverage]; }));

// mode rapide : SURVIVANTS=rapport précédent (ne reteste que les bugs passés), TRANCHE=i/n (processus en parallèle),
// SANS_CONTROLE=1 (le contrôle des guides les avait déjà laissés passer), RESULTATS=fichier json (au lieu du rapport)
let todo = pick.map((m, k) => ({ m, k }));
if (process.env.SURVIVANTS) {
  const txt = fs.readFileSync(process.env.SURVIVANTS, "utf8");
  const passed = new Set([...txt.split("## Bugs attrapés")[0].matchAll(/- ligne (\d+)\n\s+- avant : `[^`]*`\n\s+- après : `([^`]*)`/g)].map((x) => `${x[1]}|${x[2]}`));
  todo = todo.filter(({ m }) => { const l = lines[m.i]; const mut = (l.slice(0, m.at) + m.to + l.slice(m.at + m.len)).trim().slice(0, 160); return passed.has(`${m.i + 1}|${mut}`); });
}
if (process.env.TRANCHE) { const [i, n] = process.env.TRANCHE.split("/").map(Number); todo = todo.filter((_, j) => j % n === i); }
console.log(`${sites.length} endroits possibles, ${pick.length} bugs tirés, ${todo.length} à tester ici, ${sample.length} guides par contrôle`);
const BASE = path.join(TMP, "out-base");
const SANS_CONTROLE = !!process.env.SANS_CONTROLE;
const base = SANS_CONTROLE ? { testsOk: true, faults: 0 } : run(BASE);
if (!base.testsOk || base.faults !== 0) { console.log("Le moteur non muté ne passe pas : arrêt.", base); process.exit(2); }
const baseCov = SANS_CONTROLE ? {} : cov(BASE);

const results = [];
for (const { m, k } of todo) {
  const l = lines[m.i];
  const mutated = l.slice(0, m.at) + m.to + l.slice(m.at + m.len);
  fs.writeFileSync(SRC, lines.map((x, j) => (j === m.i ? mutated : x)).join("\n"));
  const chk = spawnSync(process.execPath, ["--check", SRC], { encoding: "utf8" });
  let verdict, why;
  if (chk.status !== 0) { verdict = "invalide"; why = "ne compile pas"; }
  else {
    const out = path.join(TMP, `out-${k}`);
    const r = SANS_CONTROLE ? (() => { const t = spawnSync("npm", ["test"], { cwd: E2, encoding: "utf8", timeout: 240000, shell: true }); return { testsOk: t.status === 0, faults: 0 }; })() : run(out);
    const c2 = fs.existsSync(out) ? cov(out) : {};
    const lost = Object.entries(baseCov).filter(([id, v]) => v != null && c2[id] != null && c2[id] < v).map(([id, v]) => `${id} ${v}→${c2[id]} %`);
    const caught = [!r.testsOk && "scénarios", r.faults !== 0 && `contrôle (${r.faults < 0 ? "plantage" : r.faults + " fautes"})`, lost.length && `couverture (${lost.length} guides)`].filter(Boolean);
    // passé jusque-là : la référence (ce que le joueur voit, mot pour mot) le voit-elle ?
    if (!caught.length && !process.env.SANS_REFERENCE) { const ref = spawnSync(process.execPath, ["--no-warnings", "tests/reference.mjs"], { cwd: E2, encoding: "utf8", timeout: 600000 }); if (ref.status !== 0) caught.push("référence (affichage changé)"); }
    verdict = caught.length ? "attrapé" : "passé"; why = caught.join(", ") || "aucun test ne l'a vu";
    fs.rmSync(out, { recursive: true, force: true });
  }
  results.push({ line: m.i + 1, before: l.trim().slice(0, 160), after: mutated.trim().slice(0, 160), verdict, why });
  console.log(`${k + 1}/${pick.length} ligne ${m.i + 1} : ${verdict} (${why})`);
}
if (process.env.RESULTATS) { fs.writeFileSync(process.env.RESULTATS, JSON.stringify(results)); fs.writeFileSync(SRC, ORIG); process.exit(0); }
fs.writeFileSync(SRC, ORIG);

const valid = results.filter((r) => r.verdict !== "invalide");
const caught = valid.filter((r) => r.verdict === "attrapé").length;
const L = [`# Solidité des tests (${new Date().toLocaleString("fr-FR")})`, "",
  `${valid.length} bugs glissés un par un dans engine/src/guides.js (graine ${SEED}) : **${caught} attrapés, ${valid.length - caught} passés** (score ${Math.round((caught / Math.max(1, valid.length)) * 100)} %).`,
  `Contrôle sur ${sample.length} guides (1 sur 4), plus les scénarios. Un bug « passé » est soit un angle mort des tests, soit une mutation sans effet réel : chacun est jugé ci-dessous.`, "",
  "## Bugs passés", "", ...results.filter((r) => r.verdict === "passé").map((r) => `- ligne ${r.line}\n  - avant : \`${r.before}\`\n  - après : \`${r.after}\``), "",
  "## Bugs attrapés", "", ...results.filter((r) => r.verdict === "attrapé").map((r) => `- ligne ${r.line} : ${r.why}`), ""];
fs.writeFileSync(path.join(ROOT, "docs", "MUTANTS.md"), L.join("\n"));
console.log(`\n${caught}/${valid.length} attrapés. Rapport : ${path.join(ROOT, "docs", "MUTANTS.md")}`);
// nettoyage prudent : jonctions retirées une par une, jamais suivies
// nettoyage : à la sortie (process.on exit)
