// Guides embarqués dans BigiUI : tous les guides de BigiTools, suivis en jeu sans l'application.
//   node tools/guides-addon.mjs <dossier de sortie>      (addon/BIGILUA/Guides du dépôt BigiUI)
// Chaque guide est compilé par guideplan.js pour chaque race et chaque classe ; les étapes identiques ne sont écrites qu'une fois, avec la
// liste des versions où elles servent. Un guide = une table Lua compressée (zlib), ouverte par le jeu seulement quand il est choisi.
// Base du jeu seule (game.db) : aucun personnage, aucun prix relevé. Le dossier de données est celui des tests, vide de tout joueur.
import { fork } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const RACES = { Horde: ["Orc", "Troll", "Tauren", "Scourge", "Skyborne"], Alliance: ["Human", "Dwarf", "NightElf", "Gnome", "Skyborne"] };
const CLASSES = ["WARRIOR", "PALADIN", "HUNTER", "ROGUE", "PRIEST", "SHAMAN", "MAGE", "WARLOCK", "DRUID"];
const DONJONS = ["ST", "BRD", "ULDA", "WC", "ZF", "SM", "RFD", "BFD", "MARA", "RFC", "ROL", "DM", "RFK", "SFK", "GNOMER", "STOCKS", "LBRS", "UBRS", "SCHOLO", "STRAT", "STRATH"];
const moi = fileURLToPath(import.meta.url);

// Fabrications d'un guide de métier : la liste des achats se calcule en jeu, d'après la compétence, les sacs et le niveau visé.
function metier(guide, G, titre) {
  const sk = G.__plan.profLineOf(guide);
  if (!sk || !guide.sections?.length) return null;
  const noms = {}, cr = [];
  for (const s of guide.steps) for (const a of s.actions) {
    if (a.t !== "craft" || !a.reagents?.length) continue;
    const x = guide.sections[(s.section || 0) - 1];
    for (const r of a.reagents) noms[r.item] ||= G.__plan.itemFr(r.item) || r.itemName;
    cr.push({ f: x?.from ?? 1, t: x?.to ?? 300, n: a.casts || a.count || 1, it: a.item || undefined, y: G.recetteRend(a.spell), rg: a.reagents.flatMap((r) => [r.item, r.count]) });
  }
  return cr.length ? { sk, cr, noms } : { sk };
}

// Moteur : celui de BigiTools (addon/BigiTools/Steps.lua), avec sa propre mémoire. Une seule source, pour que les deux avancent pareil.
function moteur() {
  let s = fs.readFileSync(new URL("../../addon/BigiTools/Steps.lua", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const change = (a, b) => { if (s.split(a).length !== 2) throw new Error(`Steps.lua a changé : « ${a.slice(0, 60)} »`); s = s.replace(a, () => b); };
  change("BigiToolsPlans = BigiToolsPlans or {}\n", "");
  change("BigiToolsSteps = S\n", "BIGILUA_Guides.moteur = S\n");
  change("local function me() return BigiToolsDB and BigiToolsDB.chars and BigiToolsKey and BigiToolsDB.chars[BigiToolsKey] or {} end", "local function me() return BIGILUA_Guides.perso or {} end");
  const a = s.indexOf("-- Charge le plan de ce perso."), b = s.indexOf("function S.Plan()");
  if (a < 0 || b < a) throw new Error("Steps.lua a changé : S.Load introuvable");
  s = `${s.slice(0, a)}function S.Suit(p, net) data = p and { cur = p, net = net } or nil Open(p) S.reopened = nil end\n${s.slice(b)}`;
  s += `
-- Ajouts pour BigiUI
function S.Faite(st) return isDone(st) or behindS[st.i] or false end
-- Reprendre à une étape choisie : tout ce qui précède compte comme fait, la suite est à refaire.
function S.Aller(i)
    if not plan then return end
    run.done, run.undone, run.hist, run.behind = {}, {}, {}, {}
    for _, st in ipairs(plan.steps) do if st.i < i then run.done[K(st.i)] = time() end end
    visited, deferred, behindS, S.reopened = {}, {}, {}, i
    run.t = time()
end
`;
  if (/BigiTools(DB|Key|Plans|Steps)\b/.test(s.replace(/--.*$/gm, ""))) throw new Error("Steps.lua : une variable de BigiTools reste dans le moteur");
  return s.replace(/^-- BigiTools : suivi du guide en jeu.*$/m, "-- Moteur de suivi des guides : copie de BigiTools (addon/BigiTools/Steps.lua, GPL-3), écrite par engine/tools/guides-addon.mjs. Ne pas modifier.");
}

async function transports() {
  await import("../tests/env.mjs");
  const T = await import("../src/travel.js"), { toLua } = await import("../src/guideplan.js"), { dbs } = await import("../src/knowledge.js"), out = {};
  for (const [f, race, cle] of [["Horde", "Orc", "H"], ["Alliance", "Human", "A"], ["Horde", "Skyborne", "HS"], ["Alliance", "Skyborne", "AS"]]) {
    const net = T.network({ faction: f, raceFile: race, spells: T.TELEPORTS.map((t) => ({ name: t.spell })) }, { ground: false });
    delete net.hs; delete net.g;
    for (const n of net.n) delete n.k;
    // auberges : lieu où la pierre de foyer est liée -> position
    net.au = {};
    for (const { name } of dbs().G.prepare("SELECT DISTINCT name FROM area").all()) { const w = T.innOf(name, f === "Horde"); if (w) net.au[name] = [w.cont, Math.round(w.wx), Math.round(w.wy)]; }
    out[cle] = net;
  }
  return toLua(out);
}

async function compileTout(part, parts, sortie) {
  await import("../tests/env.mjs");
  const P = await import("../src/guideplan.js"), G = await import("../src/guides.js"), { luaBytes } = await import("../src/navpack.js");
  const cat = G.catalog(), out = [], corps = {};
  for (let n = part; n < cat.length; n += parts) {
    const g = cat[n], guide = G.__plan.guide(g.id), V = [], versions = new Map(), etapes = new Map(), quetes = {}, ek = new Map();
    const cle = {}; // « HOrcWARRIOR » -> version
    let titre = null, suites = {};
    for (const f of g.faction ? [g.faction] : ["Horde", "Alliance"]) for (const race of RACES[f]) for (const CLASS of CLASSES) {
      const C = G.__test.charState("guides-addon");
      C.me = { CLASS, race, faction: f, level: 60, sex: 2 }; C.level = 60; C.sansHV = true; // un prix d'hôtel des ventes figé serait faux dès le lendemain
     
      C.d = { ...C.d, classFile: CLASS, raceFile: race, faction: f };
      C.s = { ...C.s, settings: { ...C.s.settings, groupQuests: false, dungeons: g.withDungeons || g.category === "donjon" ? DONJONS : [], reagents: "farm", profTarget: {} } };
      if (!G.__plan.fits(g, C)) continue;
      const r = await P.__compile({ key: "guides-addon", G: guide, C, trace: null, routes: false, zones: { perMob: 14, maxMobs: 3 } });
      titre ||= r.title;
      // métier : tranche de compétence de chaque étape, pour s'arrêter au niveau choisi en jeu
      if (guide.sections?.length) for (const s of r.steps) { const x = guide.sections[(guide.steps[s.i]?.section || 0) - 1]; if (x) { s.sf = x.from; s.st = x.to; } }
      const steps = r.steps.map((s) => P.toLua(s)), e = P.toLua(r.ek), nx = G.__plan.nextFor(guide, C) || "";
      const sig = `${steps.join("\n")}\u0000${e}\u0000${nx}`;
      let v = versions.get(sig);
      if (!v) {
        v = V.push(nx) ; versions.set(sig, v);
        r.steps.forEach((s, i) => { const k = `${s.i}\u0000${steps[i]}`; if (!etapes.has(k)) etapes.set(k, { i: s.i, lua: steps[i], v: [] }); etapes.get(k).v.push(v); });
        if (!ek.has(e)) ek.set(e, []); ek.get(e).push(v);
      }
      Object.assign(quetes, r.quests);
      cle[f[0] + race + CLASS] = v;
    }
    if (!V.length) continue;
    const l = [...etapes.values()].sort((a, b) => a.i - b.i);
    const extra = metier(guide, G, titre);
    const lua = `return {id=${P.luaStr(g.id)},title=${P.luaStr(titre)},nv=${V.length},v=${P.toLua(cle)},nx=${P.toLua(V)},quests=${P.toLua(quetes)},${extra ? `metier=${P.toLua(extra)},` : ""}ek={${[...ek].map(([e, v]) => `{v=${P.toLua(v)},e=${e}}`).join(",")}},`
      + `steps={${l.map((s) => (s.v.length === V.length ? s.lua : `{v=${P.toLua(s.v)},s=${s.lua}}`)).join(",\n")}}}`;
    corps[g.id] = luaBytes(zlib.deflateSync(Buffer.from(lua), { level: 9 })).toString("latin1");
    const native = g.src === "polestar" ? (g.races?.length ? g.races.map((x) => (x === "Undead" ? "Scourge" : x)) : undefined) : g.defaultfor && g.defaultfor !== "None" ? RACES.Horde.concat(RACES.Alliance).filter((race) => CLASSES.some((CLASS) => G.applies(g.defaultfor, { CLASS, race, faction: g.faction, level: 60 }))) : undefined;
    const lph = g.stats?.xph ? g.stats.xph / G.XP_TO_LEVEL[Math.max(1, Math.min(59, Math.round(((g.minLevel ?? 1) + (g.maxLevel ?? 60)) / 2)))] : null;
    const rendues = g.category === "pex" ? [...new Set(guide.steps.flatMap((s) => s.actions.filter((a) => a.t === "turnin" && a.id).map((a) => a.id)))] : undefined;
    out.push({ n, id: g.id, t: titre, c: g.category, s: g.src === "rxp" ? "RestedXP" : g.src === "polestar" ? "Polestar" : "BigiTools", f: g.faction ? g.faction[0] : undefined, a: g.minLevel ?? undefined, b: g.maxLevel ?? undefined,
      e: Number(g.steps?.length ?? g.steps) || undefined, d: g.withDungeons || undefined, z: g.zone && G.__plan.uimapFr?.(g.zone) || undefined, r: native, non: g.defaultfor === "None" || undefined, h: g.stats?.heures ?? undefined, lph: lph ? Math.round(lph * 100) / 100 : undefined, q: rendues, sk: extra?.sk,
      dos: G.__plan.folderFr(g.folder) || undefined, k: Object.keys(cle).length < (g.faction ? 45 : 90) ? Object.keys(cle).join(" ") : undefined, o: lua.length });
  }
  fs.writeFileSync(sortie, JSON.stringify({ out, corps }));
}

// Moteur et licences : refaits seuls avec --annexes <dossier>, sans recompiler les guides.
function annexes(dest) {
  fs.writeFileSync(path.join(dest, "Moteur.lua"), moteur());
  // licences des sources, telles quelles
  const G0 = new URL("../data/guides/", import.meta.url);
  for (const [de, vers] of [["rxp/LICENSE", "LICENCE-RestedXP.txt"], ["polestar/LICENSE", "LICENCE-Polestar.txt"], ["polestar/NOTICES.txt", "NOTICES-Polestar.txt"]]) fs.copyFileSync(new URL(de, G0), path.join(dest, vers));
}

if (process.argv[2] === "--annexes") { annexes(path.resolve(process.argv[3])); process.exit(0); }
if (process.argv[2] === "--part") { await compileTout(Number(process.argv[3]), Number(process.argv[4]), process.argv[5]); process.exit(0); }

const dest = path.resolve(process.argv[2] || "Guides"), N = Math.max(1, Math.min(18, os.cpus().length - 4)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "guides-addon-"));
const t0 = Date.now();
if (!fs.existsSync(path.join(dest, "Moteur.lua"))) console.log("Nouveau dossier : ses fichiers sont à inscrire dans BIGILUA.toc.");
await Promise.all([...Array(N).keys()].map((k) => new Promise((ok, ko) => fork(moi, ["--part", k, N, path.join(tmp, `${k}.json`)], { execArgv: ["--no-warnings"] }).on("exit", (c) => (c ? ko(new Error(`partie ${k} : ${c}`)) : ok())))));
const { luaBytes } = await import("../src/navpack.js"), { toLua } = await import("../src/guideplan.js");
const parts = [...Array(N).keys()].map((k) => JSON.parse(fs.readFileSync(path.join(tmp, `${k}.json`), "utf8")));
fs.rmSync(tmp, { recursive: true, force: true });
const cat = parts.flatMap((p) => p.out).sort((a, b) => a.n - b.n), corps = Object.assign({}, ...parts.map((p) => p.corps));
for (const c of cat) delete c.n;
const HEAD = "-- Écrit par BigiTools (engine/tools/guides-addon.mjs). Ne pas modifier.\n-- Guides RestedXP (CC BY-NC-SA 4.0) et Polestar (GPL-3), corrigés et traduits par BigiTools : voir LICENCE-RestedXP.txt et LICENCE-Polestar.txt.\n";
fs.mkdirSync(dest, { recursive: true });
for (const f of fs.readdirSync(dest)) if (/^(RestedXP|Polestar|BigiTools)\d+\.lua$/.test(f)) fs.unlinkSync(path.join(dest, f));
const files = [];
// un fichier par source : chaque licence reste avec ses guides
for (const src of ["RestedXP", "Polestar", "BigiTools"]) {
  let buf = [], taille = 0, k = 0;
  const vide = () => { if (!buf.length) return; const f = `${src}${++k}.lua`; fs.writeFileSync(path.join(dest, f), Buffer.concat([Buffer.from(`${HEAD}local g = BIGILUA_Guides.g\n`), ...buf])); files.push(f); buf = []; taille = 0; };
  for (const c of cat) {
    if (c.s !== src) continue;
    const l = Buffer.concat([Buffer.from(`g["${c.id}"]=`), Buffer.from(corps[c.id], "latin1"), Buffer.from("\n")]);
    buf.push(l); taille += l.length;
    if (taille > 1.5e6) vide();
  }
  vide();
}
const lourd = Math.max(...cat.map((c) => c.o));
for (const c of cat) delete c.o;
const serre = (texte) => luaBytes(zlib.deflateSync(Buffer.from(texte), { level: 9 }));
fs.writeFileSync(path.join(dest, "Catalogue.lua"), Buffer.concat([Buffer.from(`${HEAD}BIGILUA_Guides = { format = 1, g = {}, liste = `), serre(`return ${toLua(cat)}`), Buffer.from(",\ntransports = "), serre(`return ${await transports()}`), Buffer.from(" }\n")]));
annexes(dest);
console.log(`${cat.length} guides, ${files.length} fichiers, ${(files.concat("Catalogue.lua").reduce((s, f) => s + fs.statSync(path.join(dest, f)).size, 0) / 1e6).toFixed(1)} Mo, ${Math.round((Date.now() - t0) / 1000)} s ; plus gros guide ouvert : ${lourd} octets`);
process.exit(0);
