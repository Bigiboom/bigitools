// Gestion des addons WoW Forever : inventaire, fiches CurseForge, installation, mise à jour, désinstallation, rappel en jeu.
// Règles (venant de l'expérience sur l'install du joueur) :
//  - toujours sauvegarder avant de remplacer ou retirer : Documents\WoW-addons-backup-<date> ;
//  - ne copier que les dossiers compatibles Forever (Interface 160xx, ou .toc _Forever / _Camelot) ;
//  - le client Forever charge le suffixe _Camelot.toc : le recréer depuis _Forever.toc s'il manque ;
//  - addons protégés : jamais mis à jour ni retirés automatiquement.
import fs from "node:fs";
import os from "node:os";
import fsp from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { createHash } from "node:crypto";
import { WOW_DIR, DATA_DIR } from "./paths.js";
import { fetchT, saveFile, copieDossier, renomme } from "./files.js";
import { compatible } from "./interface.js";

export const ADDONS_DIR = path.join(WOW_DIR, "Interface", "AddOns");
const REGISTRY_FILE = path.join(DATA_DIR, "addons-registry.json");
const CHECK_FILE = path.join(DATA_DIR, "addons-check.json");
const BACKUP_BASE = process.env.BIGITOOLS_BACKUPS || (process.platform === "darwin" ? path.join(DATA_DIR, "sauvegardes") : path.join(os.homedir(), "Documents")); // Mac : l'accès à Documents demande une autorisation ; remplaçable pour les tests
const TOP = JSON.parse(fs.readFileSync(new URL("./addons-top.json", import.meta.url), "utf8"));

// exceptions propres à ce poste : { protected: { dossier: raison }, warn: { clé: avertissement }, noAuto: { clé: raison } }
const LOCAL = (() => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "addons-local.json"), "utf8")); } catch { return {}; } })();
export const PROTECTED = {
  ...LOCAL.protected,
  BigiTools: "Addon maison de l'app BigiTools : géré par l'app elle-même.",
  BIGILUA: "BigiUI : installé et mis à jour par l'app BigiTools (Réglages, « Interface BigiUI »).",
  BIGILUA_WIM: "Copie temporaire de l'historique de WIM, retirée par l'app une fois reprise.",
  Grimoire: "Ancien nom de l'addon BigiTools : retiré au passage à BigiTools.",
};

// Avertissements avant mise à jour
export const WARN = {
  ...LOCAL.warn,
  "questie": "Questie et QuestieDB vont ensemble : mettre à jour les deux en même temps.",
  "questiedb": "Questie et QuestieDB vont ensemble : mettre à jour les deux en même temps.",
};

// Paquets connus dont les dossiers n'indiquent pas leur projet CurseForge
const KNOWN = [
  { key: "auctionator", match: /^Auctionator$/ },
  // DBM : les fiches cfwidget sont figées, on suit les publications GitHub officielles
  { key: "deadly-boss-mods", title: "DBM (Deadly Boss Mods)", github: { repo: "DeadlyBossMods/DeadlyBossMods", asset: /^DBM-Core-.*\.zip$/i }, match: /^DBM-(Core|GUI|StatusBarTimers|VPVEM)$/ },
  { key: "deadly-boss-mods-dbm-dungeons", title: "DBM Donjons", github: { repo: "DeadlyBossMods/DBM-Dungeons", asset: /^DBM-Dungeons-.*\.zip$/i }, match: /^DBM-Party-/ },
  { key: "dbm-vanilla", title: "DBM Raids Vanilla/Forever", github: { repo: "DeadlyBossMods/DBM-Vanilla", asset: /Forever.*\.zip$/i }, match: /^DBM-(Raids-Vanilla|Azeroth)$/ },
  { key: "details", projectId: 61284, match: /^Details(_.*)?$/ },
  { key: "dungeonjournal", match: /^ForeverDungeonJournal$/ },
  { key: "forever-fishing", match: /^ForeverFishing$/ },
  { key: "layer-swap", match: /^LayerSwap$/ },
  { key: "loot-triage", match: /^LootTriage$/ },
  { key: "lueur", match: /^Lueur$/ },
  { key: "mageaoe", match: /^MageAoE$/ },
  { key: "nova-instance-tracker", projectId: 393085, match: /^NovaInstanceTracker$/ },
  { key: "polestar-guides", match: /^Polestar(_.*)?$/ },
  { key: "wooty-portals", match: /^WootyPortals$/ },
  { key: "questiedb", title: "QuestieDB", github: { repo: "Questie/QuestieDB", asset: /-Forever\.zip$/i }, match: /^QuestieDB$/ },
];

const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const writeJSON = (f, v) => saveFile(f, JSON.stringify(v, null, 1));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stripColors = (s) => String(s || "").replace(/\|T[^|]*\|t/g, "").replace(/\|c[0-9a-fA-F]{8}/g, "").replace(/\|r/g, "").replace(/\s+/g, " ").trim();

export function registry() { return readJSON(REGISTRY_FILE, {}); }
function saveRegistry(r) { writeJSON(REGISTRY_FILE, r); }
// Sauvegardes remises par le joueur : dossier -> { version, quand }. Valable tant que cette version est en place, même pour un addon absent du registre.
const REMIS_FILE = path.join(path.dirname(REGISTRY_FILE), "addons-remis.json");
const remisParJoueur = (f, l = readJSON(REMIS_FILE, {})) => { const r = l[f.toLowerCase()]; return r && (readToc(f)?.version ?? null) === r.version ? r : null; };

// ------------------------------------------------------------------ inventaire local
function readToc(folder) {
  const dir = path.join(ADDONS_DIR, folder);
  let tocs;
  try { tocs = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".toc")); } catch { return null; }
  if (!tocs.length) return null;
  const pref = tocs.find((t) => /_Camelot\.toc$/i.test(t)) || tocs.find((t) => /_Forever\.toc$/i.test(t))
    || tocs.find((t) => t.toLowerCase() === folder.toLowerCase() + ".toc") || tocs[0];
  let text;
  try { text = fs.readFileSync(path.join(dir, pref), "utf8").slice(0, 8000); } catch { return null; } // fichier occupé ou illisible : un addon de moins, pas toute la liste
  const meta = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^##\s*([^:]+):\s*(.*)$/.exec(line);
    if (m && !(m[1].trim() in meta)) meta[m[1].trim()] = m[2].trim();
  }
  return { folder, tocs, title: stripColors(meta.Title) || folder, version: meta.Version || null, notes: stripColors(meta["Notes-frFR"] || meta.Notes),
    interface: meta.Interface || null, projectId: meta["X-Curse-Project-ID"] ? Number(meta["X-Curse-Project-ID"]) : null,
    lod: /^1$/.test(meta.LoadOnDemand || ""), deps: meta.Dependencies || meta.RequiredDeps || null };
}

// Regroupe les dossiers en « paquets » (un paquet = un téléchargement)
export function installed() {
  const reg = registry();
  const folders = fs.existsSync(ADDONS_DIR) ? fs.readdirSync(ADDONS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name) : []; // « .Nom.installation » : préparation de l'app
  const tocs = folders.map(readToc).filter(Boolean);
  const byFolder = Object.fromEntries(tocs.map((t) => [t.folder, t]));
  const pkgs = new Map();
  let sansTsm = false; // avec BigiUI, TSM est désactivé en jeu, sauf s'il a été remis à la demande
  try { const j = JSON.parse(fs.readFileSync(path.join(ADDONS_DIR, "..", "BigiUI-installation.json"), "utf8")); sansTsm = !!j.installe && fs.existsSync(path.join(ADDONS_DIR, "BIGILUA")) && !j.repris?.includes("TradeSkillMaster"); } catch { /* BigiUI absent */ }
  const claim = (key, base, folder) => {
    if (!pkgs.has(key)) pkgs.set(key, { key, folders: [], ...base });
    pkgs.get(key).folders.push(folder);
  };
  for (const t of tocs) {
    if (/^(BigiTools_Nav_|BIGILUA_Relief_|BIGILUA_Encyclopedie$)/.test(t.folder)) continue; // cartes de marche écrites par l'app (navpack.js), relief et encyclopédie livrés avec BigiUI : pas un addon à gérer
    const regEntry = Object.values(reg).find((r) => r.folders?.includes(t.folder));
    if (PROTECTED[t.folder]) { claim(t.folder, { protected: PROTECTED[t.folder], title: t.folder === "BIGILUA" ? "BigiUI" : t.title }, t.folder); continue; }
    if (/^TradeSkillMaster(_AppHelper)?$/.test(t.folder) && (sansTsm || !byFolder.TradeSkillMaster)) { claim("TradeSkillMaster_AppHelper", { protected: "Garde les prix de l'application TSM à jour. Désactivé en jeu : rien ne s'affiche.", title: "Prix de l'application TSM" }, t.folder); continue; }
    if (regEntry) { claim(regEntry.key, { slug: regEntry.slug, projectId: regEntry.projectId, github: githubSpec(regEntry.github, regEntry.key), title: regEntry.title }, t.folder); continue; }
    const known = KNOWN.find((k) => k.match.test(t.folder));
    if (known) { claim(known.key, { slug: known.github ? null : known.key, projectId: known.projectId, github: known.github, title: known.title || null }, t.folder); continue; }
    if (t.projectId) { claim(`cf-${t.projectId}`, { projectId: t.projectId, title: null }, t.folder); continue; }
    claim(t.folder, { untracked: true, title: t.title }, t.folder);
  }
  return [...pkgs.values()].map((p) => {
    const score = (t) => (/core$/i.test(t.folder) ? -100 : 0) + (t.version ? 0 : 50) + t.folder.length;
    const main = p.folders.map((f) => byFolder[f]).sort((a, b) => score(a) - score(b))[0];
    const mtime = Math.max(...p.folders.map((f) => { try { return fs.statSync(path.join(ADDONS_DIR, f)).mtimeMs; } catch { return 0; } }));
    const reg2 = reg[p.key], ailleurs = !!reg2?.toc && reg2.toc !== main.version; // changé hors de BigiTools : la fiche en place fait foi
    // un zip garde les dates de l'auteur : la date de changement du fichier dit quand il a été posé
    const pose = !ailleurs ? 0 : Math.max(mtime, ...p.folders.flatMap((f) => [path.join(ADDONS_DIR, f), ...byFolder[f].tocs.map((t) => path.join(ADDONS_DIR, f, t))]).map((f) => { try { return fs.statSync(f).ctimeMs; } catch { return 0; } }));
    return { ...p, title: p.title || main.title, version: (!ailleurs && reg2?.display) || main.version, tocVersion: main.version, notes: main.notes,
      refus: ailleurs ? null : reg2?.refus ?? null, fileId: ailleurs ? null : reg2?.fileId ?? null, installedAt: pose ? new Date(pose).toISOString() : reg2?.installedAt ?? (mtime ? new Date(mtime).toISOString() : null), folders: p.folders.sort() };
  }).sort((a, b) => a.title.localeCompare(b.title));
}

// ------------------------------------------------------------------ CurseForge (cfwidget) et GitHub
const absent = (m) => Object.assign(new Error(m), { absent: true }); // réponse claire de la source, pas une panne de réseau
const cfCache = new Map();
export async function cfProject(ref) {
  const key = String(ref);
  const hit = cfCache.get(key);
  if (hit && Date.now() - hit.t < 30 * 60e3) return hit.v;
  const url = /^\d+$/.test(key) ? `https://api.cfwidget.com/${key}` : `https://api.cfwidget.com/wow/addons/${key.replace(/^.*\/wow\/addons\//, "").replace(/[/?#].*$/, "")}`;
  const res = await fetchT(url, { headers: { "User-Agent": "bigitools-local" } });
  if (!res.ok) throw res.status === 404 ? absent(`Projet introuvable sur cfwidget : ${key}`) : new Error(`cfwidget ${res.status} pour ${key}`);
  const d = res.status === 202 ? null : await res.json();
  if (!d?.id && !d?.files) throw new Error("cfwidget prépare la fiche de cet addon : réessayer dans une minute."); // panne passagère : rien n'est gardé en mémoire
  const v = { id: d.id, title: d.title, summary: d.summary, thumbnail: d.thumbnail, downloads: d.downloads?.total ?? null,
    url: d.urls?.curseforge || `https://www.curseforge.com/wow/addons/${key}`, slug: (d.urls?.curseforge || "").split("/").pop() || key,
    files: (d.files || []).map((f) => ({ id: f.id, name: f.name, display: f.display, type: f.type, versions: f.versions || [], uploaded: f.uploaded_at, size: f.filesize })) };
  cfCache.set(key, { t: Date.now(), v });
  return v;
}

// Dernier fichier compatible Forever : release > beta > alpha ; les builds « -g<hash> » passent après
export function pickForeverFile(files) {
  const forever = files.filter((f) => f.versions.some((v) => /^1\.60(\.|$)/.test(v)));
  const rank = (f) => ({ release: 3, beta: 2, alpha: 1 }[f.type] || 0) * 10 - (/-g[0-9a-f]{7}/i.test(f.display) ? 5 : 0);
  return forever.sort((a, b) => rank(b) - rank(a) || new Date(b.uploaded) - new Date(a.uploaded))[0] || null;
}

// Le motif du fichier GitHub est gardé en texte dans le registre (une RegExp devient {} en JSON)
const assetRegExp = (a) => (a instanceof RegExp ? a : typeof a === "string" && a ? new RegExp(a, "i") : null);
function githubSpec(g, key) {
  if (!g?.repo) return null;
  const known = KNOWN.find((k) => k.github && (k.key === key || k.github.repo.toLowerCase() === g.repo.toLowerCase()));
  return { repo: g.repo, asset: assetRegExp(g.asset) ? g.asset : known?.github.asset ?? GITHUB_DEFAULT_ASSET };
}
const GITHUB_DEFAULT_ASSET = "(forever|camelot).*\\.zip$";
const serialGithub = (g) => ({ repo: g.repo, asset: assetRegExp(g.asset).source });

async function githubRelease(repo) {
  const res = await fetchT(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { "User-Agent": "bigitools-local", Accept: "application/vnd.github+json" } });
  if (res.status === 404) throw absent(`GitHub : aucune version publiée pour ${repo} (ou dépôt introuvable).`);
  if (!res.ok) throw new Error(`GitHub ${res.status} pour ${repo}`);
  return res.json();
}
export async function githubLatest({ repo, asset }) {
  const d = await githubRelease(repo);
  const re = assetRegExp(asset);
  const a = (d.assets || []).find((x) => re.test(x.name));
  if (!a) throw absent(`Aucun fichier Forever dans la dernière version de ${repo}`);
  return { id: a.id, name: a.name, display: d.tag_name, url: a.browser_download_url, uploaded: d.published_at };
}
// Dépôt GitHub inconnu : on choisit le zip Forever, sinon l'unique zip de la version
async function githubDiscover(repo) {
  const d = await githubRelease(repo);
  const zips = (d.assets || []).filter((x) => /\.zip$/i.test(x.name));
  const forever = zips.filter((x) => /forever|camelot/i.test(x.name));
  if (forever.length) return { repo, asset: GITHUB_DEFAULT_ASSET };
  if (zips.length === 1) return { repo, asset: "\\.zip$" };
  if (!zips.length) throw new Error(`${repo} : la dernière version (${d.tag_name}) ne contient aucun zip.`);
  throw new Error(`${repo} : plusieurs zips dans la dernière version (${zips.map((z) => z.name).join(", ")}), aucun marqué Forever.`);
}

// Lien collé par le joueur ou fourni par Claude -> source
//   https://github.com/owner/repo(/...)  ->  { github: "owner/repo" }
//   https://www.curseforge.com/wow/addons/slug, slug, ID de projet  ->  { cf: ... }
export function parseRef(input) {
  const s = String(input || "").trim();
  const gh = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i.exec(s);
  if (gh) return { github: `${gh[1]}/${gh[2]}` };
  const cf = /curseforge\.com\/wow\/addons\/([\w-]+)/i.exec(s);
  if (cf) return { cf: cf[1] };
  const wago = /addons\.wago\.io\/addons\/([\w-]+)/i.exec(s);
  if (wago) return { cf: wago[1] }; // même slug sur Wago et CurseForge dans la plupart des cas
  if (/^\d+$/.test(s)) return { cf: s };
  if (/^[\w-]+$/.test(s)) return { cf: s.toLowerCase() };
  if (/^[\w.-]+\/[\w.-]+$/.test(s)) return { github: s };
  throw new Error(`Lien non reconnu : ${s}. Coller l'adresse d'une page CurseForge ou d'un dépôt GitHub.`);
}

// Numéro de version extrait d'un texte : « Polestar-0.4.5.1.zip » -> 0.4.5.1, « DBM-Dungeons-r274 » -> r274
// jeu : versions du jeu annoncées par le fichier. « Mon addon 2.1.0 (1.60.1) » est en version 2.1.0.
function versionToken(s, jeu = []) {
  const t = String(s || "").toLowerCase();
  const dotted = (t.match(/\d+(?:\.\d+)+/g) || []).sort((a, b) => b.length - a.length), siennes = dotted.filter((v) => !/^1\.60(\.|$)/.test(v) && !jeu.includes(v));
  if (siennes.length) return siennes[0];
  const r = t.replace(/\d+(?:\.\d+)+/g, " ").match(/\br?\d{2,}\b/);
  return r ? r[0] : dotted[0] || null;
}
const versionFichier = (f) => versionToken(f.display, f.versions) || versionToken(f.name, f.versions);
// version d'essai : « 2.1-beta3 », « 2.1 rc1 » ; null pour une version finale
const essai = (s) => { const m = /(?:^|[^a-z])(alpha|beta|rc)[\s._-]*(\d*)(?![a-z])/i.exec(String(s || "")); return m ? { rang: ["alpha", "beta", "rc"].indexOf(m[1].toLowerCase()), n: Number(m[2] || 0) } : null; };
// a plus récente que b ? (« 1.10.2 » après « 1.9 », « r274 » après « r270 »)
function newerVersion(a, b) {
  const p = (v) => v.replace(/^r/, "").split(".").map(Number), x = p(a), y = p(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
// true = à jour, false = mise à jour, null = impossible à dire
export function sameVersion(pkg, file) {
  const a = versionToken(pkg.tocVersion), b = versionFichier(file);
  // version installée plus récente que la fiche (fiche en retard) : jamais remplacée par l'ancienne
  // « 1.0-beta2 » installée, « 1.0-beta3 » ou « 1.0 » publiée : même numéro, version différente
  if (a && b && !newerVersion(a, b) && !newerVersion(b, a)) { // « 2.0 » et « 2.0.0 » : la même
    const x = essai(pkg.tocVersion), y = essai(file.display) || essai(file.name);
    if (!x || (y && x.rang === y.rang && x.n === y.n)) return true;
    return !(!y || y.rang > x.rang || (y.rang === x.rang && y.n > x.n));
  }
  if (a && b) return newerVersion(a, b) && !!pkg.installedAt && !!file.uploaded && new Date(pkg.installedAt) >= new Date(file.uploaded);
  // Pas de numéro lisible : on compare la date d'installation à la date de publication
  if (pkg.installedAt && file.uploaded) return new Date(pkg.installedAt) >= new Date(file.uploaded);
  return null;
}

// ------------------------------------------------------------------ vérification des mises à jour
// stop : arrêt demandé (remplacement des addons) ; la vérification en cours est abandonnée, le dernier résultat reste.
// Trois délais dépassés de suite sur une source : elle n'est plus interrogée cette fois-ci, au lieu de 15 s par addon.
export async function checkUpdates({ onProgress, stop } = {}) {
  const pkgs = installed(), avant = lastCheck(), connus = new Map((avant?.addons || []).map((r) => [r.key, r]));
  const out = [];
  const muettes = { github: 0, cf: 0 };
  let i = 0, joints = 0, pannes = 0;
  for (const p of pkgs) {
    if (stop?.()) return avant || { checkedAt: null, addons: [], updates: 0 };
    i++;
    onProgress?.(i, pkgs.length, p.title);
    const row = { key: p.key, title: p.title, installed: p.version, folders: p.folders };
    if (p.protected) { out.push({ ...row, status: "protected", note: p.protected }); continue; }
    if (p.untracked) { out.push({ ...row, status: "untracked", note: "Source inconnue : demander à BigiTools de l'identifier." }); continue; }
    const source = p.github ? "github" : "cf";
    try {
      let latest;
      if (muettes[source] >= 3) throw new Error("Source injoignable.");
      if (p.github) latest = await githubLatest(p.github);
      else {
        const cf = await cfProject(p.projectId || p.slug);
        latest = pickForeverFile(cf.files);
        muettes.cf = 0;
        row.title = p.title || cf.title;
        row.url = cf.url;
        if (!latest) { out.push({ ...row, status: "error", note: "Aucun fichier Forever publié." }); continue; }
      }
      joints++; muettes[source] = 0;
      row.latest = latest.display;
      row.latestDate = latest.uploaded;
      const same = p.fileId ? p.fileId === latest.id : sameVersion(p, latest);
      row.status = same === null ? "unknown" : same ? "ok" : "update";
      // publiée après, mais de numéro inférieur (correctif d'une ancienne branche) : proposée au clic, jamais posée d'office
      const ici = versionToken(p.fileId ? p.version : p.tocVersion), la = versionFichier(latest);
      row.inferieure = row.status === "update" && !!ici && !!la && newerVersion(ici, la);
      const remis = row.status === "update" ? p.folders.map((f) => remisParJoueur(f)).filter(Boolean) : [];
      if (remis.length === p.folders.length && !registry()[p.key] && p.projectId && Object.values(registry()).some((r) => r.projectId === p.projectId)) { row.status = "ok"; row.note = "Module remis depuis une sauvegarde : la version actuelle de l'addon ne le contient plus."; }
      const warnKey = p.key === "cf-334372" ? "questie" : p.key;
      const warn = WARN[warnKey] || p.folders.map((f) => NO_AUTO_FOLDERS[f]).find(Boolean);
      if (warn) row.warning = warn;
      if (row.status === "update" && (remis.some((r) => !latest.uploaded || Date.parse(latest.uploaded) <= r.quand) || p.refus && (p.refus.id ? p.refus.id === latest.id : versionToken(p.refus.display, latest.versions) === versionToken(latest.display, latest.versions)))) {
        row.refusee = true;
        row.note = "Version remplacée par une sauvegarde : jamais remise automatiquement.";
      } else if (row.inferieure) row.note = `Version publiée de numéro inférieur à celle installée (${row.installed}) : jamais installée automatiquement.`;
      if (row.status === "unknown") row.note = "Version installée illisible : une mise à jour la rendra suivie.";
    } catch (e) {
      const c = connus.get(p.key);
      if (e.absent) joints++; else pannes++;
      if (/^(TimeoutError|AbortError|TypeError)$/.test(e.name)) muettes[source]++;
      // source injoignable : ce qui était connu de cette même version reste valable
      if (!e.absent && c?.latest && c.installed === p.version) Object.assign(row, c, { folders: p.folders, ancien: true, ...(!c.refusee && !c.inferieure && { note: "Source injoignable : dernier état connu." }) });
      else { row.status = "error"; row.note = String(e.message || e); }
    }
    out.push(row);
    await sleep(120);
  }
  const muet = pannes > 0 && !joints; // hors ligne : la date de la dernière vérification réussie reste
  const result = { checkedAt: muet && avant?.checkedAt ? avant.checkedAt : new Date().toISOString(), ...(muet && { horsLigne: true }), addons: out, updates: out.filter((r) => r.status === "update").length };
  writeJSON(CHECK_FILE, result);
  try { writeReminder(result); } catch { /* fichier tenu par le jeu ou protégé : le rappel suivra à la prochaine vérification */ }
  return result;
}
export const lastCheck = () => readJSON(CHECK_FILE, null);

// Fichier lu par l'addon BigiTools au chargement : rappel en jeu
export function writeReminder(result) {
  const dir = path.join(ADDONS_DIR, "BigiTools");
  if (!fs.existsSync(dir)) return;
  const q = (s) => JSON.stringify(String(s ?? "")); // chaîne JSON = chaîne Lua valide pour ce contenu
  const ups = (result?.addons || []).filter((r) => r.status === "update");
  const lua = `-- Écrit par l'app BigiTools à chaque vérification. Ne pas modifier.\nBigiToolsReminder = {\n  t = ${Math.floor(Date.now() / 1000)},\n  updates = {\n${
    ups.map((u) => `    { name = ${q(u.title)}, from = ${q(u.installed)}, to = ${q(u.latest)} },`).join("\n")}\n  },\n}\n`;
  saveFile(path.join(dir, "Reminder.lua"), lua);
}

// ------------------------------------------------------------------ installation
function backupDir() {
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dir = path.join(BACKUP_BASE, `WoW-addons-backup-${stamp}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function backupPath(folder) {
  const dst = path.join(backupDir(), folder);
  return fs.existsSync(dst) ? `${dst}-${Date.now()}` : dst;
}
// message d'un déplacement impossible : le disque plein n'a rien à voir avec un fichier occupé
const bloque = (folder, e) => new Error(e.code === "ENOSPC" ? `${folder} : disque plein, la sauvegarde ne peut pas être faite dans ${BACKUP_BASE}. Libérer de la place et réessayer.` : `${folder} : dossier utilisé par un autre programme (${e.code || e.message}). Fermer le jeu et réessayer.`);
// etape(nom) : noté avant chaque changement par swapIn, pour pouvoir remettre l'addon après une coupure
function moveToBackup(folder, dst = null, etape = () => {}) {
  const src = path.join(ADDONS_DIR, folder);
  if (!fs.existsSync(src)) return null;
  dst ||= backupPath(folder);
  try { renomme(src, dst); } catch { // autre disque, ou fichier tenu par le jeu
    try { copieDossier(src, dst); }
    catch (e) { try { fs.rmSync(dst, { recursive: true, force: true }); } catch { /* sauvegarde partielle */ } throw bloque(folder, e); }
    etape("retrait"); // sauvegarde complète : à partir d'ici, c'est elle qui fait foi
    try { fs.rmSync(src, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); }
    catch (e) {
      try { complete(dst, src); etape("copie"); fs.rmSync(dst, { recursive: true, force: true }); } catch { /* fichier encore tenu : la sauvegarde reste, swapIn remet l'addon */ }
      throw bloque(folder, e); }
  }
  return dst;
}
const fichiers = (d) => fs.readdirSync(d, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(d, f)).isFile()).sort();
// Marque d'un dossier (noms, tailles, dates : gardés par un renommage) : reconnaît plus tard celui qui a été posé ou retiré. null : illisible, rien n'est sûr
function empreinte(d) {
  try { return createHash("sha1").update(fichiers(d).map((f) => { const s = fs.statSync(path.join(d, f)); return `${f}|${s.size}|${s.mtimeMs}`; }).join("\n")).digest("hex"); } catch { return null; }
}
// tous les fichiers de « a » sont dans « b », identiques
const contenu = (a, b) => fichiers(a).every((f) => {
  const x = path.join(a, f), y = path.join(b, f); if (!fs.existsSync(y)) return false;
  const s = fs.statSync(x), t = fs.statSync(y); return s.size === t.size && (s.mtimeMs === t.mtimeMs || fs.readFileSync(x).equals(fs.readFileSync(y)));
});
// remet dans « vers » les fichiers qui y manquent, sans toucher à ceux qui sont restés (un fichier tenu par le jeu est toujours là)
function complete(de, vers) {
  for (const f of fichiers(de)) { const y = path.join(vers, f); if (!fs.existsSync(y)) { fs.mkdirSync(path.dirname(y), { recursive: true }); fs.copyFileSync(path.join(de, f), y); } }
  if (!contenu(de, vers)) throw new Error("dossier modifié");
}
// Échange coupé au milieu (coupure de courant, arrêt forcé) : remis d'après le journal écrit par swapIn. Tous les nouveaux dossiers
// en place : l'échange est gardé. Sinon les anciens reviennent. Un dossier inattendu à la place de l'ancien est gardé à côté, sous .Nom.ecarte-<heure>.
// Un journal par dossier de jeu : changer de dossier n'efface pas celui d'un autre, resté à reprendre. Un deuxième, horodaté, quand le premier attend encore.
const SWAP_FILE = path.join(DATA_DIR, `addons-echange-${createHash("sha1").update(path.resolve(ADDONS_DIR).toLowerCase()).digest("hex").slice(0, 10)}.json`);
// Remplacement complet du dossier AddOns coupé en plein milieu (bigiui.js) : un addon posé maintenant partirait avec le dossier provisoire.
function exigeEntier() {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(ADDONS_DIR, "..", "BigiUI-installation.json"), "utf8")); } catch { return; }
  if (j?.encours) throw new Error("L'installation de BigiUI a été interrompue et doit d'abord être reprise. Fermer complètement le jeu : BigiTools la termine aussitôt, puis réessayer.");
}
// Copie coupée avant l'échange : la préparation, inutile, est retirée. Plus d'une heure : pas celle d'une opération en cours.
function nettoiePreparations() {
  let l = [];
  try { l = fs.readdirSync(ADDONS_DIR).filter((n) => /^\..+\.(installation|restauration|reprise)$/.test(n)); } catch { return; }
  for (const n of l) try { const d = path.join(ADDONS_DIR, n); if (Date.now() - fs.statSync(d).mtimeMs > 3600e3) fs.rmSync(d, { recursive: true, force: true }); } catch { /* occupé : au prochain lancement */ }
}
const journaux = () => { let l = []; try { l = fs.readdirSync(DATA_DIR).filter((n) => /^addons-echange.*\.json$/.test(n)); } catch { /* dossier absent */ }
  return l.map((n) => ({ fichier: path.join(DATA_DIR, n), j: readJSON(path.join(DATA_DIR, n), null) })).filter(({ j }) => Array.isArray(j?.etapes) && path.resolve(j.dossier).toLowerCase() === path.resolve(ADDONS_DIR).toLowerCase()); };
export function repareEchange() {
  const l = journaux(), remis = [], rates = [];
  if (!l.length) { nettoiePreparations(); return remis; }
  if (!fs.existsSync(ADDONS_DIR)) return remis; // remplacement complet du dossier en cours (bigiui.js) : repris d'abord
  for (const { fichier, j } of l) {
    // retour déjà commencé : jamais « fini », même si plus aucun dossier préparé n'attend
    const fini = !j.retour && j.etapes.every((s) => s.etape === "retrait" && !la(s.ready) && la(path.join(ADDONS_DIR, s.f)) !== !!s.retire);
    const r = fini ? [] : remets(j, fichier, remis);
    if (r.length) { rates.push(...r); continue; } // le journal reste : nouvel essai au prochain lancement
    for (const { ready } of j.etapes) try { fs.rmSync(ready, { recursive: true, force: true }); } catch { /* préparation : refaite à la prochaine mise à jour */ }
    fs.rmSync(fichier, { force: true });
  }
  if (rates.length) throw new Error(rates.join(" ; "));
  return remis;
}
// À appeler avant de préparer ces dossiers : ce qui reste d'un échange coupé est repris. Un dossier encore bloqué n'arrête que les opérations qui le touchent.
function exigeRepris(dossiers) {
  let cause; try { repareEchange(); return; } catch (e) { cause = e.message || e.code; }
  const pris = new Set(journaux().flatMap(({ j }) => j.etapes.map((s) => s.f.toLowerCase())));
  if (dossiers.some((f) => pris.has(f.toLowerCase()))) throw new Error(`Un addon reste à remettre en place après une coupure (${cause}). Fermer le jeu et réessayer.`);
}
const la = (p) => !!p && fs.existsSync(p);
// Remet les anciens dossiers, du dernier au premier. Peut être coupé et repris autant de fois que nécessaire. Un dossier trouvé en place :
//   l'ancien, resté là même en partie : complété, il compte comme remis ; celui posé par l'échange, reconnu à son empreinte : écarté avec la préparation ;
//   tout autre (posé par le joueur) : gardé à côté, sous .Nom.ecarte-<heure>. Étape « reprise » : la place est libérée, le dossier en place est donc l'ancien.
// Rend les dossiers non remis, avec leur cause ; un dossier occupé n'empêche pas les autres de revenir.
function remets(j, fichier, remis = []) {
  const rates = [], ecrit = () => { try { saveFile(fichier, JSON.stringify(j), { journal: true }); } catch { /* disque plein : le retour reste possible */ } };
  const jette = (d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* sauvegarde en double */ } };
  j.retour = true; ecrit();
  for (const s of [...j.etapes].reverse()) try {
    const { f, ready, backup, retire } = s, dst = path.join(ADDONS_DIR, f);
    if (!s.etape || (s.etape === "reprise" && la(dst))) continue; // pas encore commencé, ou déjà revenu
    if (s.etape === "copie" && la(dst)) { // jamais retiré : la sauvegarde, en double ou coupée, est inutile. Un autre dossier posé depuis : elle est gardée
      if (la(backup) && ((s.origine && empreinte(dst) === s.origine) || contenu(backup, dst))) jette(backup);
      continue;
    }
    if (la(dst)) {
      const pose = !retire && !!s.empreinte && !la(ready) && empreinte(dst) === s.empreinte;
      if (!la(backup)) { if (!backup && pose) renomme(dst, ready); continue; } // sinon, seule copie : elle reste
      if (!pose && contenu(dst, backup)) { complete(backup, dst); s.etape = "reprise"; ecrit(); jette(backup); remis.push(f); continue; }
      renomme(dst, pose ? ready : path.join(ADDONS_DIR, `.${f}.ecarte-${Date.now()}`));
    }
    if (!la(backup)) { if (backup && la(ready)) renomme(ready, dst); continue; }
    s.etape = "reprise"; ecrit();
    try { renomme(backup, dst); } catch { // autre disque : copie à côté, puis renommage
      const tmp = path.join(ADDONS_DIR, `.${f}.reprise`);
      fs.rmSync(tmp, { recursive: true, force: true });
      copieDossier(backup, tmp);
      renomme(tmp, dst);
    }
    remis.push(f);
  } catch (e) { rates.push(`${s.f} non remis en place (copie : ${s.backup}) : ${e.code || e.message}`); }
  return rates;
}
// met les dossiers préparés en place, tous ou aucun : stage = Map(dossier -> chemin préparé dans AddOns)
// retires : dossiers à mettre en sauvegarde dans le même échange, sans remplaçant
function swapIn(stage, retires = []) {
  exigeEntier();
  exigeRepris([...stage.keys(), ...retires]);
  const etapes = [...stage, ...retires.map((f) => [f, path.join(ADDONS_DIR, `.${f}.installation`), true])].map(([f, ready, retire]) => { const ici = path.join(ADDONS_DIR, f), y = fs.existsSync(ici);
    return { f, ready, ...(retire ? { retire } : { empreinte: empreinte(ready) }), backup: y ? backupPath(f) : null, ...(y && { origine: empreinte(ici) }), etape: null }; });
  const fichier = journaux().some((x) => x.fichier === SWAP_FILE) ? SWAP_FILE.replace(/\.json$/, `-${Date.now()}.json`) : SWAP_FILE; // celui d'un autre addon attend encore
  const j = { dossier: ADDONS_DIR, etapes }, note = (s, etape) => { s.etape = etape; saveFile(fichier, JSON.stringify(j), { journal: true }); };
  try {
    for (const s of etapes) {
      note(s, "copie");
      moveToBackup(s.f, s.backup, (x) => note(s, x));
      note(s, "retrait");
      if (!s.retire) renomme(s.ready, path.join(ADDONS_DIR, s.f));
    }
    fs.rmSync(fichier, { force: true });
  } catch (e) {
    const rates = remets(j, fichier);
    if (rates.length) e.message += ` ; ${rates.join(" ; ")}`; // le journal reste : nouvel essai au prochain lancement
    else {
      for (const { ready } of etapes) try { fs.rmSync(ready, { recursive: true, force: true }); } catch { /* préparation : refaite à la prochaine mise à jour */ }
      try { fs.rmSync(fichier, { force: true }); } catch { /* relu au prochain démarrage : sans effet, tout est remis */ }
    }
    throw e;
  }
  return etapes.map((x) => x.backup).filter(Boolean);
}

function isForeverFolder(dir) {
  const tocs = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".toc"));
  if (tocs.some((t) => /_(Camelot|Forever)\.toc$/i.test(t))) return true;
  return tocs.some((t) => compatible(fs.readFileSync(path.join(dir, t), "utf8").slice(0, 3000)));
}
function fixCamelotToc(dir) {
  const tocs = fs.readdirSync(dir);
  for (const t of tocs.filter((f) => /_Forever\.toc$/i.test(f))) {
    const cam = t.replace(/_Forever\.toc$/i, "_Camelot.toc");
    if (!tocs.some((x) => x.toLowerCase() === cam.toLowerCase())) { fs.copyFileSync(path.join(dir, t), path.join(dir, cam)); return cam; }
  }
  return null;
}

// Décompression sans programme extérieur : le tar de Windows refuse les chemins et les noms de fichiers hors de l'alphabet du système.
export function dezippe(b, out) {
  const abime = () => new Error("Archive illisible ou incomplète : réessayer le téléchargement.");
  let fin = b.length - 22; while (fin >= 0 && b.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw abime();
  const n = b.readUInt16LE(fin + 10), racine = path.resolve(out) + path.sep; let o = b.readUInt32LE(fin + 16);
  if (n === 0xffff || o === 0xffffffff) throw new Error("Archive trop grande pour un addon.");
  const texte = (x) => { try { return new TextDecoder("utf-8", { fatal: true }).decode(x); } catch { return x.toString("latin1"); } };
  for (let i = 0; i < n; i++) {
    if (o + 46 > b.length || b.readUInt32LE(o) !== 0x02014b50) throw abime();
    const drapeaux = b.readUInt16LE(o + 8), mode = b.readUInt16LE(o + 10), crc = b.readUInt32LE(o + 16), serre = b.readUInt32LE(o + 20), taille = b.readUInt32LE(o + 24), l = b.readUInt16LE(o + 28), la = b.readUInt32LE(o + 42);
    const nom = texte(b.subarray(o + 46, o + 46 + l)).replace(/\\/g, "/"); o += 46 + l + b.readUInt16LE(o + 30) + b.readUInt16LE(o + 32);
    const dst = path.resolve(out, nom);
    if (!`${dst}${path.sep}`.startsWith(racine) || /^[a-z]:|^\//i.test(nom)) throw new Error(`Archive refusée : chemin interdit (${nom}).`);
    if (nom.endsWith("/")) { fs.mkdirSync(dst, { recursive: true }); continue; }
    if (drapeaux & 1 || ![0, 8].includes(mode)) throw new Error("Archive protégée ou de format inconnu.");
    if (la + 30 > b.length || b.readUInt32LE(la) !== 0x04034b50) throw abime();
    const de = la + 30 + b.readUInt16LE(la + 26) + b.readUInt16LE(la + 28), brut = b.subarray(de, de + serre);
    let d; try { d = mode ? zlib.inflateRawSync(brut, { maxOutputLength: Math.max(1, taille) }) : brut; } catch { throw abime(); }
    if (d.length !== taille || zlib.crc32(d) !== crc) throw abime();
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, d);
  }
}
export async function downloadZip(tmp, url, name) {
  const res = await fetchT(url, { headers: { "User-Agent": "bigitools-local" }, redirect: "follow" }, 10 * 60e3);
  if (!res.ok) throw new Error(`Téléchargement ${res.status} : ${name}`);
  const zip = path.join(tmp, "addon.zip");
  fs.writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
  const out = path.join(tmp, "x");
  fs.mkdirSync(out);
  dezippe(fs.readFileSync(zip), out);
  return out;
}

export async function install(ref, { fileId } = {}) {
  exigeEntier();
  const reg = registry();
  ref = String(ref).trim();
  if (/[/:.]/.test(ref) && !KNOWN.some((k) => k.github?.repo === ref)) { // lien collé
    const p = parseRef(ref);
    ref = p.github || p.cf;
  }
  const topEntry = TOP.find((x) => x.slug === ref && x.id);
  if (topEntry && !KNOWN.some((k) => k.key === ref)) ref = String(topEntry.id); // slug inconnu de cfwidget : on passe par l'ID de projet
  const known = KNOWN.find((k) => k.key === ref || (k.github && k.github.repo.toLowerCase() === ref.toLowerCase()));
  const regGithub = Object.values(reg).find((r) => r.github?.repo && (r.key === ref || r.github.repo.toLowerCase() === ref.toLowerCase()));
  let file, meta;
  if (known?.github || regGithub || /^[\w.-]+\/[\w.-]+$/.test(ref)) {
    const spec = known?.github || githubSpec(regGithub?.github, regGithub?.key) || await githubDiscover(ref);
    const gh = await githubLatest(spec);
    file = { id: gh.id, name: gh.name, display: gh.display, url: gh.url };
    const key = known?.key || regGithub?.key || `gh-${spec.repo.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    meta = { key, slug: null, projectId: null, github: serialGithub(spec), title: known?.title || regGithub?.title || spec.repo.split("/")[1] };
  } else {
    const cf = await cfProject(known?.projectId || ref);
    file = fileId ? cf.files.find((f) => f.id === Number(fileId)) : pickForeverFile(cf.files);
    if (!file) throw new Error(`${cf.title} : aucun fichier compatible Forever (1.60).`);
    file.url = `https://edge.forgecdn.net/files/${Math.floor(file.id / 1000)}/${file.id % 1000}/${encodeURIComponent(file.name)}`;
    const existingKey = Object.keys(reg).find((k) => reg[k].projectId === cf.id) || installed().find((p) => p.projectId === cf.id || p.slug === cf.slug)?.key;
    meta = { key: existingKey || cf.slug, slug: cf.slug, projectId: cf.id, title: cf.title, url: cf.url };
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-addon-")), stage = new Map();
  try {
    const out = await downloadZip(tmp, file.url, file.name);
    let roots = fs.readdirSync(out, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    // zip avec un seul dossier parent qui contient les vrais dossiers d'addon
    if (roots.length === 1 && !fs.readdirSync(path.join(out, roots[0])).some((f) => f.toLowerCase().endsWith(".toc"))) {
      const base = path.join(tmp, "parent"); fs.renameSync(path.join(out, roots[0]), base); // renommé d'abord : il peut contenir un dossier du même nom
      for (const d of fs.readdirSync(base)) fs.renameSync(path.join(base, d), path.join(out, d));
      roots = fs.readdirSync(out, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    }
    const keep = roots.filter((r) => isForeverFolder(path.join(out, r)));
    const skipped = roots.filter((r) => !keep.includes(r));
    if (!keep.length) throw new Error(`${meta.title} : le fichier ${file.name} ne contient aucun dossier compatible Forever.`);
    const blocked = keep.filter((f) => PROTECTED[f]);
    if (blocked.length) throw new Error(`Refusé : ${blocked.join(", ")} est protégé (${PROTECTED[blocked[0]]})`);
    exigeEntier(); // relu : le téléchargement a pu durer
    exigeRepris(keep);
    // copie complète à côté d'abord : un disque plein ou une coupure ne touche pas l'addon en place
    fs.mkdirSync(ADDONS_DIR, { recursive: true });
    const fixes = [];
    for (const f of keep) {
      const ready = path.join(ADDONS_DIR, `.${f}.installation`);
      stage.set(f, ready);
      fs.rmSync(ready, { recursive: true, force: true });
      copieDossier(path.join(out, f), ready);
      const cam = fixCamelotToc(ready);
      if (cam) fixes.push(`${f}/${cam}`);
    }
    const now = registry(); // relu : il a pu changer pendant le téléchargement
    // Modules retirés par l'auteur : dossiers du même projet absents du nouveau fichier. Laissés en place, ils restent « à mettre à jour ».
    // Un module devenu un projet à part (autre identifiant, ou version posée par une autre application) ou remis par le joueur n'est pas concerné.
    // Windows ne distingue pas les majuscules : « WeakThing » et « Weakthing » sont le même dossier.
    const bas = (f) => f.toLowerCase(), garde = new Set(keep.map(bas)), siens = new Map((now[meta.key]?.folders || []).map((f) => [bas(f), now[meta.key].versions?.[f]]));
    const autres = new Set(Object.values(now).filter((r) => r.key !== meta.key).flatMap((r) => (r.folders || []).map(bas)));
    const projets = new Set([meta.projectId, ...keep.map((f) => readToc(f)?.projectId)].filter(Boolean));
    const retire = (f) => { const t = readToc(f); return t?.projectId ? projets.has(t.projectId) : siens.has(bas(f)) && (siens.get(bas(f)) === undefined || siens.get(bas(f)) === (t?.version ?? null)); };
    const partis = installed().flatMap((p) => p.folders).filter((f) => !garde.has(bas(f)) && !PROTECTED[f] && f !== "TradeSkillMaster_AppHelper" && !autres.has(bas(f)) && !remisParJoueur(f) && retire(f));
    const backups = swapIn(stage, partis);
    now[meta.key] = { ...meta, fileId: file.id, display: file.display, fileName: file.name, folders: keep, versions: Object.fromEntries(keep.map((f) => [f, readToc(f)?.version ?? null])), installedAt: new Date().toISOString() };
    saveRegistry(now);
    const toc = installed().find((p) => p.key === meta.key)?.tocVersion;
    if (toc) { now[meta.key].toc = toc; saveRegistry(now); }
    return { ok: true, addon: meta.title, version: file.display, folders: keep, ...(partis.length && { retires: partis }), skippedNotForever: skipped, backups, camelotTocCreated: fixes,
      note: "/reload en jeu (ou relancer le jeu) pour charger la nouvelle version." };
  } finally {
    for (const d of [tmp, ...stage.values()]) try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* dossier temporaire occupé */ }
  }
}

export async function update(key) {
  const p = installed().find((x) => x.key === key || x.folders.includes(key) || x.slug === key);
  if (!p) throw new Error(`Addon introuvable : ${key}`);
  if (p.protected) throw new Error(`Refusé : ${p.title} est protégé. ${p.protected}`);
  if (p.untracked) throw new Error(`${p.title} : source inconnue, impossible de le mettre à jour automatiquement.`);
  return install(p.github ? p.key : (p.projectId || p.slug));
}

// Jamais mis à jour automatiquement (seulement par un clic ou à la demande) ; par dossier : ni en automatique, ni par « Tout mettre à jour »
const NO_AUTO = { ...LOCAL.noAuto };
const NO_AUTO_FOLDERS = { RXPGuides: "la version publique remplace les guides d'une version payante" };
const byFolder = (row) => (row.folders || []).map((f) => NO_AUTO_FOLDERS[f]).find(Boolean) || null;

// mise à jour laissée au joueur : restaurée par lui, source injoignable ou numéro inférieur
const auJoueur = (r) => r.refusee || r.ancien || r.inferieure;
// des mises à jour que le cycle automatique posera vraiment
export const aPoser = (check) => (check?.addons || []).some((r) => r.status === "update" && !auJoueur(r) && !byFolder(r) && !NO_AUTO[r.key]);
export async function updateAll({ check, auto = false, stop } = {}) {
  check ||= await checkUpdates({ stop });
  const results = [];
  for (const r of check.addons.filter((x) => x.status === "update")) {
    if (stop?.()) return { updated: results, remaining: check.updates - results.length };
    if (auto && auJoueur(r)) continue;
    const why = byFolder(r) || (r.inferieure ? "numéro inférieur à la version installée" : auto && NO_AUTO[r.key]);
    if (why) { results.push({ ok: false, skipped: true, addon: r.title, error: `à mettre à jour séparément (${why})` }); continue; }
    try { results.push(await update(r.key)); } catch (e) { results.push({ ok: false, addon: r.title, error: String(e.message || e) }); }
  }
  const after = await checkUpdates({ stop });
  return { updated: results, remaining: after.updates };
}

export function uninstall(key) {
  const p = installed().find((x) => x.key === key || x.folders.includes(key) || x.slug === key);
  if (!p) throw new Error(`Addon introuvable : ${key}`);
  if (p.protected) throw new Error(`Refusé : ${p.title} est protégé. ${p.protected}`);
  // tous les dossiers ou aucun, avec le même journal que les mises à jour : une coupure au milieu est reprise
  const backups = swapIn(new Map(), p.folders);
  const reg = registry();
  delete reg[p.key];
  saveRegistry(reg);
  return { ok: true, addon: p.title, movedToBackup: backups, note: "Rien n'est supprimé : les dossiers sont dans la sauvegarde du jour. /reload en jeu." };
}

// ------------------------------------------------------------------ top 50
export async function top() {
  const inst = installed();
  return TOP.map((t) => ({ ...t, installed: inst.some((p) => p.slug === t.slug || p.key === t.slug || (t.folders || []).some((f) => p.folders.includes(f))) }));
}
export async function topDetails(slug) {
  const t = TOP.find((x) => x.slug === slug);
  try { const cf = await cfProject(t?.id || slug); return { thumbnail: cf.thumbnail, downloads: cf.downloads, latest: pickForeverFile(cf.files)?.display ?? null, id: cf.id }; }
  catch (e) { return { error: String(e.message || e) }; }
}

// ------------------------------------------------------------------ sauvegardes : lister et restaurer
const tocVersion = (dir) => {
  try {
    const toc = fs.readdirSync(dir).find((f) => /\.toc$/i.test(f));
    return toc ? (/^## Version:\s*(.+)$/m.exec(fs.readFileSync(path.join(dir, toc), "utf8"))?.[1] || "").trim() || null : null;
  } catch { return null; }
};
export function listBackups() {
  const out = [], here = new Map(); // version installée, lue une fois par dossier
  let dirs = [];
  try { dirs = fs.readdirSync(BACKUP_BASE).filter((d) => /^WoW-addons-backup-\d{4}-\d{2}-\d{2}$/.test(d)); } catch { return out; }
  for (const d of dirs.sort().reverse()) {
    const base = path.join(BACKUP_BASE, d);
    let folders = [];
    try { folders = fs.readdirSync(base).filter((f) => fs.statSync(path.join(base, f)).isDirectory()); } catch { continue; }
    // même jour : la première sauvegarde n'a pas d'horodatage, les suivantes si ; la plus récente d'abord
    const stamp = (f) => Number(/-(\d{13})$/.exec(f)?.[1] || 0);
    for (const f of folders.sort((a, b) => stamp(b) - stamp(a) || a.localeCompare(b))) {
      const folder = f.replace(/-\d{13}$/, "");
      if (!here.has(folder)) here.set(folder, { installed: tocVersion(path.join(ADDONS_DIR, folder)), present: fs.existsSync(path.join(ADDONS_DIR, folder)) });
      out.push({ date: d.slice("WoW-addons-backup-".length), folder, path: path.join(base, f), version: tocVersion(path.join(base, f)),
        ...here.get(folder) });
    }
  }
  return out;
}
// garde les 3 sauvegardes les plus récentes de chaque dossier ; dry = compte seulement
export async function cleanBackups({ keep = 3, dry = true } = {}) { // asynchrone : des centaines de dossiers, le moteur continue de répondre
  const size = async (d) => {
    let n = 0;
    for (const e of await fsp.readdir(d, { withFileTypes: true, recursive: true })) if (e.isFile()) try { n += (await fsp.stat(path.join(e.parentPath, e.name))).size; } catch { /* disparu */ }
    return n;
  };
  const seen = new Map();
  let count = 0, bytes = 0;
  for (const b of listBackups()) { // de la plus récente à la plus ancienne
    const n = (seen.get(b.folder) || 0) + 1;
    seen.set(b.folder, n);
    if (n <= keep) continue;
    try { const s = await size(b.path); if (!dry) await fsp.rm(b.path, { recursive: true, force: true }); bytes += s; count++; } catch { /* dossier occupé : gardé */ }
  }
  if (!dry && fs.existsSync(BACKUP_BASE)) for (const d of fs.readdirSync(BACKUP_BASE).filter((x) => /^WoW-addons-backup-\d{4}-\d{2}-\d{2}$/.test(x))) try { fs.rmdirSync(path.join(BACKUP_BASE, d)); } catch { /* pas vide */ }
  return { count, bytes, keep };
}
// remet une sauvegarde en place ; la version installée est d'abord sauvegardée à son tour (rien n'est perdu)
export function restoreBackup(backupPath) {
  const p = path.resolve(String(backupPath || ""));
  const day = path.dirname(p);
  if (path.dirname(day) !== path.resolve(BACKUP_BASE) || !/^WoW-addons-backup-\d{4}-\d{2}-\d{2}$/.test(path.basename(day)) || !fs.existsSync(p) || !fs.statSync(p).isDirectory())
    return { error: "Sauvegarde introuvable." };
  const folder = path.basename(p).replace(/-\d{13}$/, "");
  if (folder === "BigiTools") return { error: "L'addon BigiTools est géré par l'app : pas de restauration." };
  if (PROTECTED[folder]) return { error: `${folder} est protégé (${PROTECTED[folder]}) : pas de restauration automatique.` };
  exigeEntier(); exigeRepris([folder]);
  // copie d'abord à côté, puis échange : si la copie échoue, l'addon en place n'est pas touché
  const tmp = path.join(ADDONS_DIR, `.${folder}.restauration`);
  fs.rmSync(tmp, { recursive: true, force: true });
  let saved;
  try { copieDossier(p, tmp); [saved = null] = swapIn(new Map([[folder, tmp]])); }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  // le registre décrit la version téléchargée : il suit celle qui vient d'être remise, sinon la page Addons annonce encore la nouvelle
  writeJSON(REMIS_FILE, { ...readJSON(REMIS_FILE, {}), [folder.toLowerCase()]: { version: readToc(folder)?.version ?? null, quand: Date.now() } });
  const reg = registry(), e = Object.values(reg).find((r) => r.folders?.includes(folder));
  if (e) {
    const toc = installed().find((x) => x.key === e.key)?.tocVersion || null;
    // version que le joueur vient d'écarter : plus jamais remise par les mises à jour automatiques
    if (e.fileId || !e.refus && e.toc && e.toc !== toc) e.refus = { id: e.fileId || null, display: e.display || e.toc };
    Object.assign(e, { fileId: null, fileName: null, display: toc, toc, installedAt: new Date(fs.statSync(p).mtimeMs).toISOString() });
    saveRegistry(reg);
  }
  return { ok: true, folder, restored: tocVersion(path.join(ADDONS_DIR, folder)), previousSavedTo: saved, note: "/reload en jeu (ou relancer le jeu) pour charger cette version." };
}
