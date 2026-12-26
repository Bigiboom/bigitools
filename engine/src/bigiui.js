// Installateur unique de BigiTools et BigiUI (dossier BIGILUA) dans un client WoW Forever.
// Règle générale : tout ou rien. Le nouveau dossier AddOns est préparé à côté, puis échangé par renommage ; l'ancien est gardé
// sous AddOns.old-AAAA-MM-JJ. Un journal, écrit avant le moindre changement, permet de tout remettre après une coupure.
// Ce module ne connaît ni les réglages ni le dossier du jeu de l'app : tout lui est donné en paramètre (essais sur un faux jeu).
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { saveFile, copieFichier } from "./files.js";
import { interfaceDe } from "./interface.js";
import { parseSavedVariables } from "./lua.js";

const ECRITS = ["Needs.lua", "Reminder.lua", "ItemTips.lua", "Plan.lua"]; // écrits par l'app dans l'addon BigiTools : repris, jamais remplacés
const JOURNAL = "Interface/BigiUI-installation.json";
const ACTIF = "Interface/AddOns";
const MARGE = 300e6;
// TSM_PRIX : dossier où l'application TSM écrit les prix. TSM_JEU : son addon. Les deux restent en place, sinon l'application TSM
// pourrait ne plus rien écrire. L'addon est désactivé en jeu : rien ne s'affiche, et TSM_PRIX, qui en dépend, n'est pas chargé.
const TSM_PRIX = "TradeSkillMaster_AppHelper", TSM_JEU = "TradeSkillMaster";
// Addons que BigiUI présente à son style et qui font le travail : sans eux, sa page reste vide. Laissés en place, actifs ou non selon le joueur.
const COMPAGNONS = ["LayerSwap"];
const GERES = /^(BigiTools|BIGILUA|BIGILUA_WIM|BIGILUA_Relief_.+|BIGILUA_Encyclopedie|Grimoire|BigiTools_Nav_.+)$/i; // fournis par l'installateur : hors de la liste des anciens addons

// Hauteurs du terrain pour BigiUI : un addon par continent, livré à côté de BIGILUA et chargé à la demande par le jeu.
const reliefs = (paquet) => { const d = path.dirname(paquet.bigiui); return dossiers(d).filter((n) => /^BIGILUA_(?:Relief_\w+|Encyclopedie)$/.test(n)).map((n) => [n, path.join(d, n)]); };

const existe = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const lit = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } };
const dossiers = (d) => { try { return fs.readdirSync(d).filter((n) => { if (n.startsWith(".")) return false; // préparations de l'app (.Nom.installation)
   try { return fs.statSync(path.join(d, n)).isDirectory(); } catch { return false; } }); } catch { return []; } };
const jourDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// premier nom libre : AddOns.old-2026-12-23, puis -2, -3… (plusieurs passages le même jour)
function nomLibre(wowDir, base) {
  for (let i = 1; ; i++) { const n = i === 1 ? base : `${base}-${i}`; if (!existe(path.join(wowDir, n))) return n; }
}
export function versionPlusRecente(a, b) {
  const [x, y] = [a, b].map((v) => String(v || "0").replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0));
  for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// ------------------------------------------------------------------ erreurs lisibles
export class Refus extends Error { constructor(code, message) { super(message); this.code = code; } }
export function lisible(e, wowDir) {
  if (e instanceof Refus) return e.message;
  const ou = e?.path ? ` (${path.relative(wowDir, e.path) || e.path})` : "";
  if (e?.code === "ENOSPC") return "Disque plein : place insuffisante pour terminer.";
  if (["EBUSY", "EPERM", "EACCES", "ENOTEMPTY"].includes(e?.code)) return `Fichier ou dossier utilisé par un autre programme, ou protégé${ou}. Fermer le jeu, l'application TSM, le gestionnaire d'addons et l'Explorateur, puis réessayer.`;
  if (e?.code === "EROFS") return "Disque en lecture seule.";
  return String(e?.message || e);
}

// ------------------------------------------------------------------ clients et jeu ouvert
const estForever = (d) => {
  if (!fs.existsSync(d)) return false;
  const f = lit(path.join(d, ".flavor.info"));
  return f ? /\bwowf\b/i.test(f) : /^_forever/i.test(path.basename(d)) && fs.existsSync(path.join(d, "Interface"));
};
// clients Forever : les dossiers connus et leurs voisins (…\World of Warcraft\_forever_, _forever_ptr_…)
export function clients(connus, actif = "") {
  const vus = new Map(), cle = (d) => path.resolve(d).toLowerCase();
  const ajoute = (d) => { if (d && !vus.has(cle(d)) && estForever(d)) vus.set(cle(d), path.resolve(d)); };
  for (const d of [actif, ...connus].filter(Boolean)) {
    ajoute(d);
    const racine = path.dirname(path.resolve(d));
    for (const n of dossiers(racine)) if (/^_.+_$/.test(n)) ajoute(path.join(racine, n));
  }
  return [...vus.values()].map((dir) => ({ dir, nom: path.basename(dir), actif: !!actif && cle(dir) === cle(actif), addons: dossiers(path.join(dir, ACTIF)).length, ...etat(dir) }));
}
const lance = (exe, args) => new Promise((ok, ko) => execFile(exe, args, { windowsHide: true, timeout: 20000, maxBuffer: 4e6 }, (e, out) => (e ? ko(e) : ok(String(out)))));
const EXE_JEU = /^wow(classic|forever)?[tb]?(-64|-arm64)?\.exe$/i;
// programmes nommés wow… : [nom, chemin], chemin vide s'il est illisible
async function programmesWow() {
  try {
    const out = await lance("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Process -Filter \"Name like 'wow%'\" -ErrorAction Stop | ForEach-Object { $_.Name + '|' + $_.ExecutablePath }; 'fin'"]);
    if (!/fin\s*$/.test(out)) throw new Error("liste incomplète");
    return out.split(/\r?\n/).filter((l) => l.includes("|")).map((l) => { const i = l.indexOf("|"); return [l.slice(0, i), l.slice(i + 1).trim()]; });
  } catch {
    try { return (await lance("tasklist.exe", ["/fo", "csv", "/nh"])).split(/\r?\n/).map((l) => [/^"([^"]+)"/.exec(l)?.[1] || "", ""]); }
    catch { throw new Refus("jeu", "Impossible de vérifier si le jeu est fermé."); }
  }
}
// Mac : ps donne le chemin complet de chaque programme. Seul le client de ce dossier compte, pas un autre World of Warcraft.
export const ouvertMac = (sortie, dossiers) => sortie.split("\n").some((l) => dossiers.some((d) => l.trim().toLowerCase().startsWith(`${d}/`) && /world of warcraft/i.test(l.trim().slice(d.length))));
// Vrai si ce client tourne. Chemin du programme illisible : relu deux fois (un autre client qui démarre ou se ferme n'a pas de
// chemin pendant un instant), puis compté comme ouvert (jeu lancé en administrateur).
export async function jeuOuvert(wowDir, { programmes = programmesWow, pause = 700 } = {}) {
  const ici = new Set([path.resolve(wowDir).toLowerCase()]);
  try { ici.add(fs.realpathSync.native(wowDir).toLowerCase()); } catch { /* chemin tel quel */ }
  if (process.platform !== "win32") {
    try { return ouvertMac(await lance("ps", ["-axo", "comm="]), [...ici]); } catch { throw new Refus("jeu", "Impossible de vérifier si le jeu est fermé."); }
  }
  for (let reste = 2; ; reste--) {
    const l = (await programmes()).filter(([nom]) => EXE_JEU.test(nom));
    if (l.some(([, exe]) => exe && ici.has(path.dirname(exe).toLowerCase()))) return true;
    if (l.every(([, exe]) => exe)) return false;
    if (!reste) return true;
    await new Promise((ok) => setTimeout(ok, pause));
  }
}
async function exigeFerme(wowDir, ouvert) {
  if (await ouvert(wowDir)) throw new Refus("jeu", "Le jeu est ouvert : le fermer complètement, puis réessayer.");
}

// ------------------------------------------------------------------ fiches d'addon (.toc)
function fiche(dir) {
  const nom = path.basename(dir);
  let t = "";
  for (const f of [`${nom}_Camelot.toc`, `${nom}_Forever.toc`, `${nom}.toc`]) if ((t = lit(path.join(dir, f)))) break;
  if (!t) { try { t = lit(path.join(dir, fs.readdirSync(dir).find((f) => /\.toc$/i.test(f)) || "?")); } catch { /* illisible */ } }
  const champ = (re) => (re.exec(t)?.[1] || "").replace(/\|T[^|]*\|t|\|A[^|]*\|a|\|c[0-9a-f]{8}|\|cn[^:]*:|\|r/gi, "").replace(/\s+/g, " ").trim();
  return { titre: champ(/^##\s*Title:(.*)$/im) || nom, version: champ(/^##\s*Version:(.*)$/im) || null,
    besoins: champ(/^##\s*(?:RequiredDeps|Dependencies|Dep\w*):(.*)$/im).split(",").map((s) => s.trim()).filter(Boolean) };
}
export const versionDe = (dir) => (existe(dir) ? fiche(dir).version : null);
// Le paquet est complet si chaque fichier cité par le .toc est présent
function verifiePaquet(dir, nom) {
  const t = lit(path.join(dir, `${nom}.toc`));
  if (!t) throw new Refus("paquet", `Paquet ${nom} absent de l'application : la réinstaller.`);
  for (const l of t.split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("#"))) if (!fs.existsSync(path.join(dir, l.replace(/\\/g, "/")))) throw new Refus("paquet", `Paquet ${nom} incomplet (${l}) : réinstaller l'application.`);
}

// ------------------------------------------------------------------ état et journal
// Le journal sert justement après une coupure : écrit en double, la copie d'abord. Abîmé, sa copie le remplace. Absent, il n'y a rien à reprendre.
function litEtat(wowDir) {
  const f = path.join(wowDir, JOURNAL), lis = (x) => { const e = JSON.parse(fs.readFileSync(x, "utf8")); if (!e || typeof e !== "object") throw new Error("journal abîmé"); return e; };
  try { return lis(f); } catch { if (!fs.existsSync(f)) return {}; }
  try { return lis(`${f}.bak`); } catch { return {}; }
}
function ecritEtat(wowDir, e) { fs.mkdirSync(path.join(wowDir, "Interface"), { recursive: true }); const f = path.join(wowDir, JOURNAL), t = JSON.stringify(e, null, 1); saveFile(`${f}.bak`, t, { journal: true }); saveFile(f, t, { journal: true }); }
export function etat(wowDir) {
  const e = litEtat(wowDir), a = path.join(wowDir, ACTIF);
  const installe = !!e.installe && existe(path.join(a, "BIGILUA"));
  const o = e.installe && e.origine ? e.origine : null; // BIGILUA effacé à la main : l'ancienne interface peut toujours revenir
  const retour = !!o && (o.dossier === null || existe(path.join(wowDir, o.dossier)));
  return { installe, interrompu: !!e.encours || !!e.finitions || !!e.listes, coupe: !!e.encours, bigiui: versionDe(path.join(a, "BIGILUA")), bigitools: versionDe(path.join(a, "BigiTools")), date: installe ? e.date : null,
    retour, ancien: retour ? o.dossier : null, wtf: retour && o.wtf && existe(path.join(wowDir, o.wtf)) ? o.wtf : null };
}

// ------------------------------------------------------------------ copies
async function inventaire(src, l = [], rel = "") {
  for (const n of await fsp.readdir(path.join(src, rel))) {
    const r = path.join(rel, n), st = await fsp.stat(path.join(src, r)); // les liens sont suivis : la copie est autonome
    if (st.isDirectory()) { l.push({ r, dossier: true, taille: 0 }); await inventaire(src, l, r); }
    else if (st.isFile()) l.push({ r, taille: st.size, le: st.mtime });
  }
  return l;
}
const poids = (l) => l.reduce((s, f) => s + f.taille, 0);
async function copie(src, dst, liste, avance, crochet) {
  await fsp.mkdir(dst, { recursive: true });
  for (const f of liste) if (f.dossier) await fsp.mkdir(path.join(dst, f.r), { recursive: true });
  const reste = liste.filter((f) => !f.dossier);
  let i = 0, faute = null;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (i < reste.length && !faute) {
      const f = reste[i++], s = path.join(src, f.r), d = path.join(dst, f.r);
      try {
        await crochet?.("copie", s);
        const avant = await fsp.stat(s);
        await fsp.copyFile(s, d);
        const apres = await fsp.stat(d);
        if (apres.size !== avant.size && apres.size !== (await fsp.stat(s)).size) throw new Error(`Copie incomplète : ${f.r}`);
        await fsp.utimes(d, f.le, f.le).catch(() => {});
        avance?.(f.taille);
      } catch (e) { faute ||= e; }
    }
  }));
  if (faute) throw faute;
}

// ------------------------------------------------------------------ échanges par renommage, réversibles
// Antivirus, indexation : un renommage refusé un instant est retenté pendant quelques secondes.
async function renomme(wowDir, de, vers, crochet) {
  for (let i = 0; ; i++) {
    try { await crochet?.("renomme", de, vers); await fsp.rename(path.join(wowDir, de), path.join(wowDir, vers)); return; }
    catch (e) { if (i >= 8 || !["EBUSY", "EPERM", "EACCES"].includes(e.code)) throw e; await pause(250); }
  }
}
// un échange : { actif, neuf, ancien, avait } ; actif -> ancien (s'il existait), puis neuf -> actif
async function echange(wowDir, x, crochet) {
  if (x.avait) await renomme(wowDir, x.actif, x.ancien, crochet);
  await renomme(wowDir, x.neuf, x.actif, crochet);
}
// Marche arrière depuis n'importe quel point d'arrêt des échanges. Rejouable.
async function defait(wowDir, l) {
  let garde = null; // réglages (WTF) recréés par le jeu et mis de côté
  const la = (n) => existe(path.join(wowDir, n));
  for (const x of [...l].reverse()) {
    if (!la(x.neuf) && la(x.actif) && (!x.avait || la(x.ancien))) await renomme(wowDir, x.actif, x.neuf);
    if (!x.avait || !la(x.ancien)) continue;
    if (la(x.actif)) { // dossier recréé par le jeu après une coupure : mis de côté
      try { fs.rmdirSync(path.join(wowDir, x.actif)); } catch { const n = nomLibre(wowDir, `${x.actif}.ecarte-${jourDe(new Date())}`); await renomme(wowDir, x.actif, n); if (x.actif === "WTF") garde = n; }
    }
    await renomme(wowDir, x.ancien, x.actif);
  }
  return garde;
}
// Ne supprime que des dossiers créés par ce module, reconnus à leur nom
async function jette(wowDir, noms) {
  for (const n of noms || []) if (/\.(nouveau|remplace|encours)-[a-z0-9]+$/.test(n)) await fsp.rm(path.join(wowDir, n), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}
// Installation interrompue (coupure, arrêt de l'app). Échanges tous faits : elle est validée. Sinon tout est remis comme avant.
// Rend null s'il n'y avait rien à faire, sinon { resultat, quoi } : quoi est le type d'opération (installation, retour, reprise, mise à jour).
export async function repare(wowDir, { ouvert = jeuOuvert, compte = true } = {}) { // compte : false à l'ouverture de l'écran, seuls les lancements usent les essais
  const { encours: c, ...avant } = litEtat(wowDir);
  if (!c && !avant.finitions && !avant.listes) return null;
  await exigeFerme(wowDir, ouvert);
  // Listes d'addons à compléter depuis une copie des réglages : ce qui n'a pas pu l'être reste noté, avec sa copie, pour l'essai suivant.
  const remet = async (l) => {
    const reste = [];
    for (const x of l || []) {
      const restes = await completeListes(wowDir, x.copie, x.restes), essais = (x.essais || 0) + (compte ? 1 : 0);
      if (!restes.length) await jette(wowDir, [x.copie]);
      else reste.push({ ...x, restes, essais });
    }
    return reste;
  };
  const bilan = (restes) => (!restes.length ? "terminee" : litEtat(wowDir).finitions ? "partielle" : "abandonnee");
  let abandon = null;
  if (!c && avant.listes) {
    let l = await remet(avant.listes);
    const finis = l.filter((x) => compte && x.essais > ESSAIS); // abandon : la copie est gardée, sous un nom clair
    for (const x of finis) { const n = nomLibre(wowDir, `WTF.ecarte-${jourDe(new Date())}`); try { await renomme(wowDir, x.copie, n); abandon = { garde: n, restes: x.restes }; } catch { /* gardée sous son nom */ } }
    l = l.filter((x) => !finis.includes(x));
    const { listes, ...e } = litEtat(wowDir); ecritEtat(wowDir, { ...e, ...(l.length && { listes: l }) });
    const manque = l.flatMap((x) => x.restes);
    if (manque.length || abandon || !avant.finitions) {
      const fin = avant.finitions ? await finit(wowDir, { ...avant.finitions, depuis: Date.parse(avant.date) || 0 }, true, compte) : [], restes = [...new Set([...fin, ...manque, ...(abandon?.restes || [])])];
      return { resultat: !restes.length ? "terminee" : manque.length || litEtat(wowDir).finitions ? "partielle" : "abandonnee", quoi: avant.finitions?.quoi || "installation", ...(restes.length && { restes }), ...(abandon && { garde: abandon.garde }) };
    }
  }
  if (!c) { const restes = await finit(wowDir, { ...avant.finitions, depuis: Date.parse(avant.date) || 0 }, true, compte); return { resultat: bilan(restes), quoi: avant.finitions.quoi || null, ...(restes.length && { restes }) }; } // coupure pendant les finitions
  const la = (n) => existe(path.join(wowDir, n)), l = c.echanges || [];
  const fini = !!c.pret && l.every((x) => !la(x.neuf) && la(x.actif) && (!x.avait || la(x.ancien)));
  let garde = c.pret && !fini ? await defait(wowDir, l) : null;
  // Réglages remis avant la coupure, puis partie jouée : ce dossier contient des réglages récents. Gardé à côté, jamais supprimé.
  if (c.pret && !fini) for (const x of l) if (x.actif === "WTF" && la(x.neuf) && await modifie(path.join(wowDir, x.neuf), Date.parse(c.le), c.suite?.wtf && path.join(wowDir, c.suite.wtf))) await renomme(wowDir, x.neuf, garde = nomLibre(wowDir, `WTF.ecarte-${jourDe(new Date())}`));
  // Partie jouée entre la coupure et cette reprise, sans dossier AddOns : le jeu a vidé les listes d'addons actifs. La copie les a encore.
  const listes = c.pret && !fini && c.suite?.quoi === "installation" ? await remet(l.filter((x) => /^WTF\.encours-/.test(x.neuf) && la(x.neuf)).map((x) => ({ copie: x.neuf }))) : [];
  // noté avant de jeter le reste : une nouvelle coupure ne perd pas la copie
  const base = { ...avant, ...((avant.listes || listes.length) && { listes: [...(avant.listes || []), ...listes] }) };
  if (listes.length) ecritEtat(wowDir, { ...base, encours: c });
  await jette(wowDir, [...(c.temporaires || []).filter((n) => !listes.some((x) => x.copie === n)), ...(fini ? c.jetables || [] : [])]);
  ecritEtat(wowDir, fini ? { ...base, ...c.final, finitions: c.suite || avant.finitions } : base);
  const restes = !(fini || avant.finitions) ? [] : await finit(wowDir, fini && c.suite ? { ...c.suite, depuis: Date.parse(c.final?.date || c.le) || 0 } : avant.finitions, true, compte);
  restes.push(...listes.flatMap((x) => x.restes));
  return { resultat: !fini ? "annulee" : bilan(restes), ...(restes.length && { restes }), quoi: c.suite?.quoi || "mise à jour", ...(garde && { garde }) };
}
// Lignes des listes d'addons (AddOns.txt) présentes dans la copie et disparues depuis : remises. Les lignes actuelles ne changent pas.
// Rend les listes qui n'ont pas pu être complétées (occupées, protégées). seules : seulement celles-ci (nouvel essai).
async function completeListes(wowDir, copie, seules = null) {
  if (!existe(path.join(wowDir, copie))) return [];
  const rates = [], toutes = !seules || seules.includes("wtf");
  const lignes = (f) => fs.readFileSync(f, "latin1").split(/\r?\n/).filter(Boolean), nom = (x) => x.slice(0, x.lastIndexOf(":")).toLowerCase();
  let l; try { l = await inventaire(path.join(wowDir, copie)); } catch (e) { console.error("[bigiui] copie des réglages", e); return ["wtf"]; }
  for (const f of l.filter((x) => path.basename(x.r).toLowerCase() === "addons.txt" && (toutes || seules.includes(rang(wowDir, path.join(wowDir, "WTF", x.r)))))) try {
    const vers = path.join(wowDir, "WTF", f.r), la = fs.existsSync(vers) ? lignes(vers) : [], connus = new Set(la.map(nom)), plus = lignes(path.join(wowDir, copie, f.r)).filter((x) => !connus.has(nom(x)));
    if (plus.length && existe(path.dirname(vers))) saveFile(vers, Buffer.from(`${[...la, ...plus].join("\r\n")}\r\n`, "latin1"));
  } catch (e) { console.error("[bigiui] liste d'addons", f.r, e); rates.push(rang(wowDir, path.join(wowDir, "WTF", f.r))); }
  return rates;
}
// Un fichier différent de la copie d'origine (l'horloge du PC peut avoir changé) ou, sans origine, écrit après l'instant donné.
// Dossier illisible : compté comme modifié, pour ne rien perdre.
async function modifie(dir, depuis, origine) {
  try {
    if (origine) {
      const o = new Map((await inventaire(origine)).map((f) => [f.r, f]));
      return (await inventaire(dir)).some((f) => { const a = o.get(f.r); return !a || !f.dossier && (a.taille !== f.taille || Math.abs(a.le - f.le) > 2000); });
    }
    return (await inventaire(dir)).some((f) => !f.dossier && !(f.le.getTime() <= depuis)); } catch { return true; }
}
// Finitions, puis effacement de leur trace. Échec : retentées aux lancements suivants (derniere), ESSAIS fois au plus.
// Rend les fichiers qui n'ont pas pu être remis (occupés, protégés) : l'opération est alors annoncée comme partielle.
const ESSAIS = 5;
async function finit(wowDir, suite, derniere = false, compte = true) {
  if (!suite) return [];
  let restes;
  try { restes = await termine(wowDir, suite); } catch (e) { console.error("[bigiui] finitions", e); restes = [lisible(e, wowDir)]; }
  if (restes.length && (!derniere || !compte || (suite.essais || 0) < ESSAIS)) {
    try { const j = litEtat(wowDir); ecritEtat(wowDir, { ...j, finitions: { ...(j.finitions || suite), restes, essais: (suite.essais || 0) + (compte ? 1 : 0) } }); } catch { /* la trace d'origine reste */ }
    return restes;
  }
  // L'opération est déjà validée : un journal impossible à écrire n'en fait pas un échec, la trace est reprise au lancement suivant.
  try { const { finitions, ...e } = litEtat(wowDir); if (finitions) ecritEtat(wowDir, e); } catch (e) { console.error("[bigiui] finitions", e); }
  return restes;
}
// Finitions après la validation, notées dans le journal pour être faites aussi après une coupure. Un échec ici ne remet rien en cause.
async function termine(wowDir, suite) {
  const ici = (...p) => path.join(wowDir, ...p), rates = []; // listes d'addons occupées ou protégées
  if (suite?.quoi === "installation") { tsmParDefaut(wowDir, false); coupeTsm(wowDir);
    const j = litEtat(wowDir), connus = []; actives(wowDir, TSM_JEU, false, { essai: true, ou: (f) => { connus.push(rang(wowDir, f)); return false; } }); // personnages d'avant l'installation
    ecritEtat(wowDir, { ...j, tsmConnus: [...new Set([...(j.tsmConnus || []), ...connus])] });
  }
  if (suite?.quoi === "reprise") { const manque = (suite.restes || []).filter((r) => /\/addons\.txt$/.test(r)); // nouvel essai : seulement les listes manquées
    for (const n of suite.noms) actives(wowDir, n, true, { rates, ou: manque.length ? (f) => manque.includes(rang(wowDir, f)) : null }); if (suite.noms.includes(TSM_JEU)) tsmParDefaut(wowDir, true, false, rates); }
  if (suite?.quoi === "retour") {
    const { cote, wtf, reglages, collecte, depuis = 0 } = suite; // depuis : reprise après coupure, ce qui a été écrit après l'opération est plus récent
    const recent = (f) => depuis > 0 && (fs.statSync(f, { throwIfNoEntry: false })?.mtimeMs || 0) > depuis;
    await jette(wowDir, dossiers(ici("Interface")).filter((n) => /^BigiTools\.nouveau-/.test(n)).map((n) => `Interface/${n}`)); // copie coupée la fois d'avant
    // L'addon BigiTools le plus récent reste, en entier : un addon plus ancien ne lirait pas les fichiers écrits depuis par l'app.
    const src = ici(cote, "BigiTools"), dst = ici(ACTIF, "BigiTools"), id = Date.now().toString(36), garde = dossiers(ici("Interface")).filter((n) => /^BigiTools-retour\.remplace-/.test(n)).map((n) => `Interface/${n}`);
    if (!existe(dst) && garde.length) await renomme(wowDir, garde.pop(), `${ACTIF}/BigiTools`).catch(() => {}); // remplacement coupé la fois d'avant
    await jette(wowDir, garde);
    const ancienne = () => existe(src) && existe(dst) && versionPlusRecente(versionDe(src), versionDe(dst));
    if (existe(src) && (existe(dst) ? ancienne() : collecte)) {
      const neuf = `Interface/BigiTools.nouveau-${id}`, vieux = `Interface/BigiTools-retour.remplace-${id}`;
      try {
        await copie(src, ici(neuf), await inventaire(src));
        for (const f of ECRITS) if (recent(path.join(dst, f))) copieFichier(path.join(dst, f), ici(neuf, f));
        if (existe(dst)) await renomme(wowDir, `${ACTIF}/BigiTools`, vieux);
        try { await renomme(wowDir, neuf, `${ACTIF}/BigiTools`); } catch (e) { if (existe(ici(vieux))) await renomme(wowDir, vieux, `${ACTIF}/BigiTools`); throw e; }
        await jette(wowDir, [vieux]);
      } catch { await jette(wowDir, [neuf]); rates.push(`${ACTIF}/BigiTools`); }
    }
    const prix = (d) => ici(d, TSM_PRIX, "AppData.lua"); // prix reçus depuis l'installation
    try { if (existe(ici(ACTIF, TSM_PRIX)) && fs.statSync(prix(cote)).size && !(fs.statSync(prix(ACTIF), { throwIfNoEntry: false })?.mtimeMs > fs.statSync(prix(cote)).mtimeMs)) copieFichier(prix(cote), prix(ACTIF)); } catch { /* absents */ }
    if (existe(dst) && !ancienne()) for (const f of ECRITS) try { if (!recent(ici(ACTIF, "BigiTools", f))) copieFichier(ici(cote, "BigiTools", f), ici(ACTIF, "BigiTools", f)); } catch { /* absent */ }
    const remis = new Set(), copies = !reglages && wtf ? (await inventaire(ici(wtf)).catch((e) => { if (existe(ici(wtf))) rates.push(lisible(e, wowDir)); return []; })).filter((x) => path.basename(x.r).toLowerCase() === "addons.txt") : [];
    for (const f of copies) {
      const de = ici(wtf, f.r), vers = ici("WTF", f.r), cle = path.resolve(vers).toLowerCase();
      try {
        if (!existe(vers)) continue;
        if (recent(vers)) { if (fs.readFileSync(vers).equals(fs.readFileSync(de))) remis.add(cle); continue; } // déjà remise à l'essai d'avant, ou réécrite par le jeu depuis
        copieFichier(de, vers); remis.add(cle);
      } catch { rates.push(rang(wowDir, vers)); remis.add(cle); } // un seul essai par passage, la suite n'y touche pas
    }
    // Listes non remises : TSM n'est réactivé que là où BigiTools l'a désactivé, ou pour un personnage créé depuis. Un choix du joueur reste.
    const j = litEtat(wowDir);
    if (j.tsmCopie) await jette(wowDir, [j.tsmCopie]);
    if (!reglages) {
      const faits = new Set(j.tsmCoupes || []), connus = new Set([...copies.map((f) => rang(wowDir, ici("WTF", f.r))), ...(j.tsmConnus || [])]);
      actives(wowDir, TSM_JEU, true, { rates, ou: (f) => { const c = path.resolve(f).toLowerCase(); return !remis.has(c) && (faits.has(rang(wowDir, f)) || connus.size > 0 && !connus.has(rang(wowDir, f))); } });
    }
    // Un fichier manque : lui seul reste noté pour l'essai suivant. Les listes déjà traitées n'y repassent pas, un choix fait depuis en jeu reste.
    const vues = []; if (rates.length) actives(wowDir, TSM_JEU, true, { essai: true, ou: (f) => { if (!rates.includes(rang(wowDir, f))) vues.push(rang(wowDir, f)); return false; } });
    const reste = { tsmCoupes: (j.tsmCoupes || []).filter((f) => rates.includes(f)), tsmConnus: [...new Set([...(j.tsmConnus || []), ...vues])] };
    if (j.tsmCoupes || j.tsmCopie || j.tsmConnus) ecritEtat(wowDir, { ...j, tsmCopie: undefined, ...(rates.length ? reste : { tsmCoupes: undefined, tsmConnus: undefined }) });
  }
  return [...new Set(rates)];
}
// Déroulé commun : journal, préparation, échanges, validation. Au moindre échec, retour à l'état d'avant.
async function transaction(wowDir, { temporaires, jetables = [], echanges, prepare, final, ouvert, crochet, suite = null }) {
  const avant = litEtat(wowDir), encours = { le: new Date().toISOString(), temporaires, jetables, echanges, final, suite };
  let entame = false;
  try {
    ecritEtat(wowDir, { ...avant, encours });
    await prepare?.();
    await exigeFerme(wowDir, ouvert); // le jeu a pu être lancé pendant la copie
    ecritEtat(wowDir, { ...avant, encours: { ...encours, pret: true } });
    entame = true;
    for (const x of echanges) await echange(wowDir, x, crochet);
    await crochet?.("validation");
    ecritEtat(wowDir, { ...avant, ...final, finitions: suite || avant.finitions });
  } catch (e) {
    try { if (entame) await defait(wowDir, echanges); } catch (e2) {
      throw new Refus("reprise", `${lisible(e, wowDir)} Retour en arrière incomplet : ${lisible(e2, wowDir)} Il sera repris au prochain lancement de BigiTools.`);
    }
    await jette(wowDir, temporaires);
    try { ecritEtat(wowDir, avant); } catch { /* le journal reste : sans effet à la reprise, tout est déjà remis */ }
    throw new Refus(e.code || "echec", `${lisible(e, wowDir)} Rien n'a été changé.`);
  }
  await jette(wowDir, jetables);
  return await finit(wowDir, suite);
}

// ------------------------------------------------------------------ historique de WIM
// WIM n'est pas chargé : ses deux tables de messages sont recopiées dans un petit addon de données, que BigiUI lit à la connexion.
function comptes(wowDir) {
  const base = path.join(wowDir, "WTF", "Account");
  return dossiers(base).filter((n) => n !== "SavedVariables").map((n) => path.join(base, n));
}
function persosDe(compte) {
  const s = new Set();
  for (const r of dossiers(compte)) { if (r === "SavedVariables") continue; for (const p of dossiers(path.join(compte, r))) if (p !== "SavedVariables") s.add(p); }
  return [...s];
}
// Chaque compte ne reçoit que ses propres messages, même s'il est seul sur ce PC : un autre peut s'y connecter avant le nettoyage. Les dossiers de personnages s'appellent « Nom-Suite » :
// c'est UnitFullName qui rend les deux parties, parfois seulement à la connexion (BigiUI lit l'historique à ce moment-là, après
// ce fichier). Suite encore inconnue à la connexion : le nom court suffit s'il n'existe que dans ce compte.
function gardeCompte(persos, autres) {
  const table = (l) => `{ ${[...new Set(l)].map((p) => `[${JSON.stringify(p)}] = true`).join(", ")} }`, court = (p) => p.split("-")[0];
  const pris = new Set(autres.map(court));
  return [`local complets, courts = ${table(persos)}, ${table(persos.map(court).filter((n) => !pris.has(n)))}
local function ici(connecte)
  local nom, suite = UnitFullName("player")
  if not nom then return end
  if suite and suite ~= "" then return complets[nom .. "-" .. suite] or complets[nom] and courts[nom] end
  return complets[nom] or connecte and courts[nom]
end
local function pose()
`, `
end
if ici() then pose() else
  local f = CreateFrame("Frame")
  f:RegisterEvent("PLAYER_LOGIN")
  f:SetScript("OnEvent", function() if ici(true) then pose() end end)
end
`];
}
export function historiqueWim(wowDir) {
  const tous = comptes(wowDir), fichiers = [], copies = [];
  let messages = 0, illisible = 0;
  for (const c of tous) {
    const f = path.join(c, "SavedVariables", "WIM.lua");
    if (!fs.existsSync(f)) continue;
    const brut = fs.readFileSync(f, "latin1"); // octets gardés tels quels
    // une variable enregistrée commence toujours en début de ligne ; les sauts de ligne des messages sont écrits \n
    const parts = brut.split(/^(?=[A-Za-z_]\w* = )/m).filter((p) => /^WIM3_History(Archive)? = \{/.test(p));
    if (!parts.length) continue;
    const texte = parts.join("\r\n");
    try { parseSavedVariables(texte); } catch { illisible++; continue; }
    const n = (texte.match(/\bmsg(\\?"\])?\s*=/g) || []).length;
    if (!n) continue;
    messages += n;
    const [avant, apres] = gardeCompte(persosDe(c), tous.filter((x) => x !== c).flatMap(persosDe));
    fichiers.push(Buffer.concat([Buffer.from(`-- Copie de l'historique de WIM, faite par l'installateur de BigiTools. Lue une fois par BigiUI, puis retirée.\n${avant}`, "utf8"), Buffer.from(texte, "latin1"), Buffer.from(apres, "utf8")]));
    copies.push(path.basename(c));
  }
  return { fichiers, messages, illisible, comptes: copies };
}
function ecritWim(dir, { fichiers, comptes: copies }, wowDir) {
  fs.mkdirSync(dir, { recursive: true });
  fichiers.forEach((b, i) => fs.writeFileSync(path.join(dir, `Historique${i + 1}.lua`), b));
  fs.writeFileSync(path.join(dir, "BIGILUA_WIM.toc"), `## Interface: ${interfaceDe(wowDir)}\n## Title: BigiUI - historique de WIM\n## IconTexture: Interface\\AddOns\\BIGILUA\\Images\\logo\n## Notes: Copie temporaire, retirée par BigiTools une fois reprise.\n## Author: BigiTools\n## X-BigiTools-Copie: ${Date.now()}\n## X-BigiTools-Comptes: ${copies.map(encodeURIComponent).join(" ")}\n\n${fichiers.map((_, i) => `Historique${i + 1}.lua`).join("\n")}\n`);
}
// La copie n'est plus utile quand BigiUI a enregistré la reprise dans chaque compte concerné, après la création de la copie
export async function nettoieWim(wowDir, { ouvert = jeuOuvert } = {}) {
  const dir = path.join(wowDir, ACTIF, "BIGILUA_WIM");
  const toc = lit(path.join(dir, "BIGILUA_WIM.toc")), le = Number(/^## X-BigiTools-Copie: (\d+)/m.exec(toc)?.[1]);
  if (!le) return false;
  const copies = (/^## X-BigiTools-Comptes: (.*)$/m.exec(toc)?.[1] || "").trim().split(" ").map(decodeURIComponent);
  const faits = comptes(wowDir).filter((c) => copies.includes(path.basename(c))).every((c) => {
    const f = path.join(c, "SavedVariables", "BIGILUA.lua");
    try { return fs.statSync(f).mtimeMs > le && /\["wimRepris"\] = [1-9]/.test(lit(f)); } catch { return false; }
  });
  if (!faits || await ouvert(wowDir)) return false;
  if (fs.readdirSync(dir).some((n) => !/^(BIGILUA_WIM\.toc|Historique\d+\.lua)$/.test(n))) return false; // autre chose dedans : ne rien toucher
  await fsp.rm(dir, { recursive: true, force: true });
  return true;
}

// ------------------------------------------------------------------ ce qui va être fait (aucun changement)
const RAISONS = [
  [/^TradeSkillMaster/i, "Fenêtres de TSM en jeu. Inutile pour les prix : l'application TSM suffit"],
  [/^DBM-/i, "Alertes de boss, compatibles avec BigiUI"],
  [/^LayerSwap$/i, "Changement de layer, présenté dans la page Layer de BigiUI"],
  [/^Auctionator/i, "Relevés de l'hôtel des ventes, lus par BigiTools"],
  [/^WIM$/i, "Remplacé par les messages de BigiUI, qui se désactivent s'il revient"],
  [/^(Questie|ForeverDungeonJournal)/i, "BigiTools a déjà ces données"],
  [/^Details/i, "BigiUI a son propre compteur de dégâts"],
  [/^(OpenMap|TomTom)$/i, "BigiUI et BigiTools ont leur carte et leur flèche"],
  [/^(ElvUI|Bartender|Dominos|ShadowedUF|Bagnon|Plater|Leatrix_Plus)/i, "Peut recouvrir ou contredire BigiUI"],
];
// dossiers mis de côté, du plus utile au plus ancien : celui d'origine d'abord, puis les autres, le plus récent en tête
function anciens(wowDir) {
  const o = etat(wowDir).ancien, l = [];
  for (const n of dossiers(path.join(wowDir, "Interface"))) { const m = /^AddOns\.(?:old|bigiui)-(\d{4}-\d\d-\d\d)(?:-(\d+))?$/.exec(n); if (m) l.push([m[1], Number(m[2] || 1), `Interface/${n}`]); }
  l.sort((a, b) => (a[0] === b[0] ? b[1] - a[1] : a[0] < b[0] ? 1 : -1));
  return [...new Set([o, ...l.map((x) => x[2])].filter(Boolean))];
}
export function liste(wowDir) {
  const j = litEtat(wowDir), sansTsm = etat(wowDir).installe && !j.repris?.includes(TSM_JEU), src = new Map();
  for (const rel of [ACTIF, ...anciens(wowDir)]) for (const n of dossiers(path.join(wowDir, rel))) {
    if (GERES.test(n)) continue;
    if (!src.has(n)) src.set(n, { present: rel === ACTIF, garde: null, ...fiche(path.join(wowDir, rel, n)) });
    if (rel !== ACTIF) src.get(n).garde ||= rel; // dossier d'où il peut revenir
  }
  // regroupement : un module (Details_Streamer, DBM-GUI, ForeverAurasOptions) suit son addon principal
  const noms = [...src.keys()].sort((a, b) => a.length - b.length || a.localeCompare(b)), groupes = new Map(), chef = new Map();
  for (const n of noms) {
    const p = /^DBM-/i.test(n) ? noms.find((m) => /^DBM-/i.test(m) && (m === "DBM-Core" || !noms.includes("DBM-Core")))
      : noms.find((m) => m !== n && n.toLowerCase().startsWith(m.toLowerCase()) && (/^[_-]/.test(n.slice(m.length)) || src.get(n).besoins.some((b) => b.toLowerCase() === m.toLowerCase())));
    const c = p ? chef.get(p) || p : n;
    chef.set(n, c);
    if (!groupes.has(c)) groupes.set(c, []);
    groupes.get(c).push(n);
  }
  return [...groupes].map(([c, l]) => {
    const r = RAISONS.find(([re]) => re.test(c)), tous = l.map((n) => src.get(n));
    return { cle: c, titre: /^DBM-/.test(c) ? "Deadly Boss Mods" : src.get(c).titre, version: src.get(c).version, dossiers: l.sort(), raison: r?.[1] || "",
      enJeu: tous.some((x) => x.present), present: tous.every((x) => x.present), // dans le dossier AddOns actuel : en partie, en entier
      desactive: c === TSM_JEU && sansTsm && src.get(c).present, // réinstallé par l'application TSM : « reprend » le réactive
      ancien: tous.some((x) => x.garde), manque: l.filter((n) => !src.get(n).present && src.get(n).garde).map((n) => `${src.get(n).garde}/${n}`),
      besoins: [...new Set(tous.flatMap((x) => x.besoins).map((b) => noms.find((n) => n.toLowerCase() === b.toLowerCase())).filter((b) => b && chef.get(b) !== c).map((b) => chef.get(b)))] };
  }).sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
}
// Un addon repris entraîne ceux dont il dépend
export function avecBesoins(groupes, cles) {
  const pris = new Set(cles), file = [...cles];
  while (file.length) { const k = file.pop(); for (const b of groupes.find((g) => g.cle === k)?.besoins || []) if (!pris.has(b)) { pris.add(b); file.push(b); } }
  return groupes.filter((g) => pris.has(g.cle));
}
const libre = async (d) => { try { const s = await fsp.statfs(d); return s.bavail * s.bsize; } catch { return Infinity; } };

export async function plan(wowDir, paquet, { ouvert = jeuOuvert, place = libre } = {}) {
  const e = etat(wowDir), groupes = liste(wowDir), avait = existe(path.join(wowDir, ACTIF)), jour = jourDe(new Date());
  const taille = async (d) => (d && existe(d) ? poids(await inventaire(d)) : 0);
  const somme = async (l) => (await Promise.all(l.map(taille))).reduce((a, b) => a + b, 0);
  const base = await somme([path.join(wowDir, "WTF"), paquet.bigitools, paquet.bigiui, ...reliefs(paquet).map(([, src]) => src), ...dossiers(path.join(wowDir, ACTIF)).filter((n) => [TSM_PRIX, TSM_JEU, ...COMPAGNONS].includes(n) || /^BigiTools_Nav_/.test(n)).map((n) => path.join(wowDir, ACTIF, n))]);
  const dispo = await place(wowDir);
  let wim = 0;
  try { wim = historiqueWim(wowDir).messages; } catch { /* illisible : signalé à l'installation */ }
  return { ...e, ouvert: await ouvert(wowDir), groupes, avait, addons: dossiers(path.join(wowDir, ACTIF)).length, tsm: existe(path.join(wowDir, ACTIF, TSM_PRIX)), wim, dispo: Number.isFinite(dispo) ? dispo : null, base: base + MARGE,
    paquet: { bigitools: versionDe(paquet.bigitools), bigiui: versionDe(paquet.bigiui) },
    noms: { ancien: avait ? nomLibre(wowDir, `${ACTIF}.old-${jour}`) : null, wtf: existe(path.join(wowDir, "WTF")) ? nomLibre(wowDir, `WTF.copie-${jour}`) : null } };
}

// ------------------------------------------------------------------ installation
// Aucun autre addon n'est gardé, sauf TSM et COMPAGNONS : tout le dossier AddOns est mis de côté. « reprend » en remet un à la demande.
export async function installe(wowDir, paquet, { ouvert = jeuOuvert, place = libre, avance, crochet } = {}) {
  if (!estForever(wowDir)) throw new Refus("client", "Dossier du jeu non reconnu.");
  await exigeFerme(wowDir, ouvert);
  await repare(wowDir, { ouvert });
  verifiePaquet(paquet.bigitools, "BigiTools");
  verifiePaquet(paquet.bigiui, "BIGILUA");
  const relief = reliefs(paquet);
  for (const [n, src] of relief) verifiePaquet(src, n);
  const ici = (...p) => path.join(wowDir, ...p);
  const e = etat(wowDir), ancienEtat = litEtat(wowDir), avait = existe(ici(ACTIF)), id = Date.now().toString(36), jour = jourDe(new Date());
  const sourceDe = (n) => [ACTIF, e.ancien].filter(Boolean).map((b) => ici(b, n)).find(existe);
  const neuf = `${ACTIF}.nouveau-${id}`, wtfTemp = `WTF.encours-${id}`, avaitWtf = existe(ici("WTF"));
  const ancien = nomLibre(wowDir, `${ACTIF}.old-${jour}`), wtf = avaitWtf ? nomLibre(wowDir, `WTF.copie-${jour}`) : null;

  avance?.({ etape: "Vérification", part: 0 });
  const taches = [];
  try {
    const prevoit = async (phase, src, dst, etape, filtre) => taches.push({ phase, src, dst, etape, liste: (await inventaire(src)).filter((f) => !filtre || filtre(f.r)) });
    if (avaitWtf) await prevoit("reglages", ici("WTF"), ici(wtfTemp), "Copie des réglages (WTF)");
    const enJeu = ici(ACTIF, "BigiTools"), repris = new Set(ECRITS.filter((f) => { try { return fs.statSync(path.join(enJeu, f)).size > 0; } catch { return false; } }));
    await prevoit("paquet", paquet.bigitools, ici(neuf, "BigiTools"), "Préparation : BigiTools", (r) => !repris.has(r));
    if (repris.size) await prevoit("paquet", enJeu, ici(neuf, "BigiTools"), "Préparation : BigiTools", (r) => repris.has(r));
    await prevoit("paquet", paquet.bigiui, ici(neuf, "BIGILUA"), "Préparation : BigiUI");
    for (const [n, src] of relief) await prevoit("paquet", src, ici(neuf, n), "Préparation : BigiUI");
    const navs = new Set([ACTIF, e.ancien].filter(Boolean).flatMap((b) => dossiers(ici(b))).filter((n) => /^BigiTools_Nav_/.test(n)));
    for (const n of [...navs, ...[TSM_PRIX, TSM_JEU, ...COMPAGNONS].filter(sourceDe)]) await prevoit("paquet", sourceDe(n), ici(neuf, n), `Préparation : ${n}`);
  } catch (x) { throw new Refus(x.code || "lecture", `${lisible(x, wowDir)} Rien n'a été changé.`); }
  const total = taches.reduce((s, t) => s + poids(t.liste), 0), dispo = await place(wowDir);
  if (dispo < total + MARGE) throw new Refus("ENOSPC", `Place insuffisante sur le disque : ${Math.ceil((total + MARGE) / 1e6)} Mo nécessaires, ${Math.floor(dispo / 1e6)} Mo libres. Rien n'a été changé.`);

  // L'historique de WIM part dans un addon de données. Un historique illisible n'empêche pas l'installation.
  let wim = { fichiers: [], messages: 0, illisible: 0 };
  try { wim = historiqueWim(wowDir); } catch { wim.illisible = 1; }

  let fait = 0;
  // BIGILUA effacé à la main : l'interface d'avant BigiUI reste celle de la première installation, tant que son dossier existe.
  // Sans aucun addon à l'origine, ceux ajoutés depuis comptent.
  const o = ancienEtat.installe && ancienEtat.origine, garde = o && (o.dossier ? existe(ici(o.dossier)) : e.installe || !dossiers(ici(ACTIF)).some((n) => !GERES.test(n)));
  const origine = garde ? o : { dossier: avait ? ancien : null, wtf, date: jour };
  await transaction(wowDir, {
    suite: { quoi: "installation" },
    ouvert, crochet, temporaires: [neuf, wtfTemp],
    echanges: [...(avaitWtf ? [{ actif: wtf, neuf: wtfTemp, avait: false }] : []), { actif: ACTIF, neuf, ancien, avait }],
    final: { installe: true, date: new Date().toISOString(), origine, repris: [],
      dossiers: [...(ancienEtat.dossiers || []), ...(avait ? [{ dossier: ancien, wtf, date: jour }] : [])] },
    prepare: async () => {
      fs.mkdirSync(ici(neuf), { recursive: true });
      for (const t of taches) {
        const dis = () => avance?.({ phase: t.phase, etape: t.etape, part: total ? fait / total : 1 }); // phase : étape affichée à l'écran
        dis();
        await copie(t.src, t.dst, t.liste, (n) => { fait += n; dis(); }, crochet);
      }
      if (wim.fichiers.length) ecritWim(ici(neuf, "BIGILUA_WIM"), wim, wowDir);
      verifiePaquet(ici(neuf, "BigiTools"), "BigiTools");
      verifiePaquet(ici(neuf, "BIGILUA"), "BIGILUA");
      for (const [n] of relief) verifiePaquet(ici(neuf, n), n);
      avance?.({ phase: "echange", etape: "Mise en place", part: 1 });
    },
  });
  return { ...etat(wowDir), ok: true, range: avait ? ancien : null, copieWtf: wtf, wim: wim.messages, wimIllisible: wim.illisible > 0 };
}

// ------------------------------------------------------------------ retour à l'ancienne interface
// Les réglages (WTF) ne reviennent que sur demande : les remettre efface ceux faits depuis. La liste des addons actifs par
// personnage, elle, revient toujours : le jeu en retire les addons absents.
// collecte : l'addon BigiTools reste dans le jeu, même s'il n'était pas dans l'ancienne interface (sans lui, les personnages ne suivent plus).
export async function revient(wowDir, { reglages = false, collecte = false, ouvert = jeuOuvert, place = libre, avance, crochet } = {}) {
  await exigeFerme(wowDir, ouvert);
  await repare(wowDir, { ouvert });
  const e = etat(wowDir), brut = litEtat(wowDir), ici = (...p) => path.join(wowDir, ...p), id = Date.now().toString(36), jour = jourDe(new Date());
  if (!e.retour) throw new Refus("retour", "Aucune ancienne interface à remettre : le dossier gardé est introuvable.");
  if (reglages && !e.wtf) throw new Refus("retour", "Copie des réglages introuvable.");
  const vide = `${ACTIF}.nouveau-${id}`, wtfTemp = `WTF.encours-${id}`;
  const cote = nomLibre(wowDir, `${ACTIF}.bigiui-${jour}`), wtfCote = nomLibre(wowDir, `WTF.bigiui-${jour}`);
  const l = reglages ? await inventaire(ici(e.wtf)) : [], ajoute = collecte && existe(ici(ACTIF, "BigiTools")) && !(e.ancien && existe(ici(e.ancien, "BigiTools")));
  if (reglages && await place(wowDir) < poids(l) + MARGE) throw new Refus("ENOSPC", "Place insuffisante sur le disque pour remettre les réglages. Rien n'a été changé.");
  const restes = await transaction(wowDir, {
    ouvert, crochet, temporaires: [vide, wtfTemp],
    echanges: [...(reglages ? [{ actif: "WTF", neuf: wtfTemp, ancien: wtfCote, avait: existe(ici("WTF")) }] : []), { actif: ACTIF, neuf: e.ancien || vide, ancien: cote, avait: existe(ici(ACTIF)) }],
    final: { installe: false, date: new Date().toISOString(), origine: null, repris: [], dossiers: [...(brut.dossiers || []).filter((d) => d.dossier !== e.ancien), { dossier: cote, wtf: reglages ? wtfCote : null, date: jour }] },
    prepare: async () => {
      if (!e.ancien) fs.mkdirSync(ici(vide), { recursive: true });
      let fait = 0; const total = poids(l) || 1;
      if (reglages) await copie(ici(e.wtf), ici(wtfTemp), l, (n) => { fait += n; avance?.({ etape: "Copie des réglages (WTF)", part: fait / total }); }, crochet);
      avance?.({ etape: "Mise en place", part: 1 });
    },
    suite: { quoi: "retour", cote, wtf: e.wtf, reglages, collecte },
  });
  return { ...etat(wowDir), ok: true, cote, remis: e.ancien, reglages, ...((ajoute || restes.includes(`${ACTIF}/BigiTools`)) && { collecte: existe(ici(ACTIF, "BigiTools")) && !restes.includes(`${ACTIF}/BigiTools`) }), ...(restes.length && { partiel: true, restes }) };
}

// ------------------------------------------------------------------ anciens addons repris à la demande
// Copie depuis le dossier mis de côté, qui reste entier. Seuls les dossiers absents du jeu sont ajoutés, avec les addons nécessaires.
export async function reprend(wowDir, cles, { ouvert = jeuOuvert, place = libre, avance, crochet } = {}) {
  await exigeFerme(wowDir, ouvert);
  await repare(wowDir, { ouvert });
  const ici = (...p) => path.join(wowDir, ...p), id = Date.now().toString(36), tous = liste(wowDir);
  const demandes = tous.filter((g) => cles.includes(g.cle)), l = avecBesoins(tous, demandes.map((g) => g.cle)).filter((g) => g.manque.length || g.desactive); // TSM déjà là mais désactivé : à réactiver
  if (!demandes.length) throw new Refus("reprise", "Addon introuvable dans l'ancien dossier.");
  if (!existe(ici(ACTIF))) throw new Refus("reprise", "Dossier AddOns introuvable.");
  const ajouts = [];
  try {
    for (const g of l) for (const rel of g.manque) { const n = path.basename(rel); ajouts.push({ src: ici(rel), actif: `${ACTIF}/${n}`, neuf: `Interface/${n}.nouveau-${id}`, ancien: null, avait: false, titre: g.titre, liste: await inventaire(ici(rel)) }); }
  } catch (x) { throw new Refus(x.code || "lecture", `${lisible(x, wowDir)} Rien n'a été changé.`); }
  const total = ajouts.reduce((s, x) => s + poids(x.liste), 0), brut = litEtat(wowDir);
  if (await place(wowDir) < total + MARGE) throw new Refus("ENOSPC", "Place insuffisante sur le disque pour remettre cet addon. Rien n'a été changé.");
  let fait = 0;
  const restes = await transaction(wowDir, {
    suite: { quoi: "reprise", noms: [...new Set([...demandes, ...l].flatMap((g) => g.dossiers))] }, // a pu être désactivé avant d'être mis de côté
    ouvert, crochet, temporaires: ajouts.map((x) => x.neuf), echanges: ajouts.map(({ actif, neuf, ancien, avait }) => ({ actif, neuf, ancien, avait })),
    final: { repris: [...new Set([...(brut.repris || []), ...demandes.map((g) => g.cle), ...l.map((g) => g.cle)])] },
    prepare: async () => { for (const x of ajouts) await copie(x.src, ici(x.neuf), x.liste, (n) => { fait += n; avance?.({ etape: `Copie : ${x.titre}`, part: total ? fait / total : 1 }); }, crochet); },
  });
  return { ...etat(wowDir), ok: true, repris: [...new Set([...demandes, ...l].map((g) => g.titre))], ...(restes.length && { partiel: true, restes }) };
}
// Liste des addons actifs de chaque personnage (AddOns.txt, réécrite par le jeu à la fermeture). Un addon absent de la liste est actif.
const rang = (wowDir, f) => path.relative(wowDir, f).replace(/\\/g, "/").toLowerCase();
function coupeTsm(wowDir) { // garde en mémoire les listes modifiées, pour « Revenir à mon ancienne interface »
  const faits = [], n = actives(wowDir, TSM_JEU, false, { faits });
  if (n) { const j = litEtat(wowDir); try { ecritEtat(wowDir, { ...j, tsmCoupes: [...new Set([...(j.tsmCoupes || []), ...faits])] }); } catch { /* disque plein */ } }
  return n;
}
function actives(wowDir, nom, oui, { essai = false, ou = null, faits = null, rates = null } = {}) {
  let n = 0;
  for (const c of comptes(wowDir)) for (const r of dossiers(c)) if (r !== "SavedVariables") for (const p of dossiers(path.join(c, r))) {
    const f = path.join(c, r, p, "AddOns.txt");
    try {
      if (p === "SavedVariables" || !fs.existsSync(f) || ou && !ou(f)) continue;
      const t = fs.readFileSync(f, "latin1"), lignes = t.split(/\r?\n/).filter(Boolean), i = lignes.findIndex((x) => x.toLowerCase().startsWith(`${nom.toLowerCase()}:`)), v = `${nom}: ${oui ? "enabled" : "disabled"}`;
      if (i < 0 ? oui : lignes[i] === v) continue;
      if (i < 0) lignes.push(v); else lignes[i] = v;
      if (!essai) saveFile(f, Buffer.from(`${lignes.join("\r\n")}\r\n`, "latin1"));
      n++; faits?.push(rang(wowDir, f));
    } catch { rates?.push(rang(wowDir, f)); }
  }
  return n;
}
// État de TSM pour un personnage sans liste enregistrée (nouveau personnage) : ligne « DefaultState » de sa fiche, lue par le jeu.
function tsmParDefaut(wowDir, oui, essai = false, rates = null) {
  const dir = path.join(wowDir, ACTIF, TSM_JEU);
  let n = 0, l = []; try { l = fs.readdirSync(dir).filter((f) => /\.toc$/i.test(f)); } catch { /* absent */ }
  for (const f of l) try { // une fiche par client possible (TradeSkillMaster_Forever.toc) , avec ou sans marque UTF-8 au début
    const t = fs.readFileSync(path.join(dir, f), "latin1"), marque = t.startsWith("\xef\xbb\xbf") ? t.slice(0, 3) : "", nu = t.slice(marque.length).replace(/^##[ \t]*DefaultState:[^\n]*(\n|$)/gm, "");
    const voulu = marque + (oui ? nu : /^##[ \t]*Interface[^\n]*\n/m.test(nu) ? nu.replace(/^(##[ \t]*Interface[^\n]*?(\r?\n))/m, "$1## DefaultState: disabled$2") : `## DefaultState: disabled\r\n${nu}`);
    if (voulu === t) continue;
    if (!essai) saveFile(path.join(dir, f), Buffer.from(voulu, "latin1"));
    n++;
  } catch { rates?.push(rang(wowDir, path.join(dir, f))); } // fichier protégé : nouvel essai au prochain passage
  return n > 0;
}
// Installations faites par la 1.0.0 : elle ne gardait que TSM_PRIX. L'addon revient, désactivé, depuis le dossier mis de côté.
async function remetTsm(wowDir) {
  const ici = (...p) => path.join(wowDir, ...p), source = anciens(wowDir).map((d) => ici(d, TSM_JEU)).find(existe);
  if (!source || !existe(ici(ACTIF, TSM_PRIX))) return false;
  const j = litEtat(wowDir), nom = `Interface/${TSM_JEU}.nouveau-${Date.now().toString(36)}`, temp = ici(nom);
  if (j.tsmCopie) await jette(wowDir, [j.tsmCopie]); // copie coupée la fois d'avant
  ecritEtat(wowDir, { ...j, tsmCopie: nom });
  try { await copie(source, temp, await inventaire(source)); if (existe(ici(ACTIF, TSM_JEU))) throw new Error("déjà là"); fs.renameSync(temp, ici(ACTIF, TSM_JEU)); return true; }
  catch { try { fs.rmSync(temp, { recursive: true, force: true }); } catch { return false; } return false; }
  finally { if (!existe(temp)) ecritEtat(wowDir, { ...litEtat(wowDir), tsmCopie: undefined }); }
}
// L'addon TSM est désactivé, sauf s'il a été repris depuis l'ancien dossier. L'application TSM peut le remplacer ou le réinstaller à
// tout moment. Jeu ouvert : rien, il réécrirait la liste en se fermant.
export async function sansTsmEnJeu(wowDir, { ouvert = jeuOuvert } = {}) {
  const e = litEtat(wowDir);
  if (!e.installe || e.encours) return 0;
  const la = existe(path.join(wowDir, ACTIF, TSM_JEU));
  if (e.repris?.includes(TSM_JEU)) { // repris, puis retiré : oublié au second passage seulement, l'application TSM enlève un instant son dossier en le mettant à jour
    if (!la) ecritEtat(wowDir, e.tsmAbsent ? { ...e, tsmAbsent: undefined, repris: e.repris.filter((x) => x !== TSM_JEU) } : { ...e, tsmAbsent: true });
    else if (e.tsmAbsent) ecritEtat(wowDir, { ...e, tsmAbsent: undefined });
    return 0;
  }
  if (!la && !(existe(path.join(wowDir, ACTIF, TSM_PRIX)) && !await ouvert(wowDir) && await remetTsm(wowDir))) return 0;
  if (!tsmParDefaut(wowDir, false, true) && !actives(wowDir, TSM_JEU, false, { essai: true })) return 0; // rien à changer : le jeu n'est pas cherché
  if (await ouvert(wowDir)) return 0;
  const fiche = tsmParDefaut(wowDir, false);
  return coupeTsm(wowDir) || (fiche ? 1 : 0);
}

// ------------------------------------------------------------------ mise à jour du couple BigiTools + BigiUI
export function aMettreAJour(wowDir, paquet) {
  const e = etat(wowDir);
  if (!e.installe) return [];
  return [["BigiTools", paquet.bigitools, e.bigitools], ["BIGILUA", paquet.bigiui, e.bigiui], ...reliefs(paquet).map(([n, src]) => [n, src, versionDe(path.join(wowDir, ACTIF, n))])].filter(([, src, a]) => versionPlusRecente(versionDe(src), a)).map(([nom, src]) => ({ nom, src, version: versionDe(src) }));
}
// Ce qui est dit au joueur : le relief et l'encyclopédie font partie de BigiUI.
export function annonce(l, paquet) {
  const v = l.filter((x) => !/^BIGILUA_(Relief_|Encyclopedie$)/.test(x.nom));
  if (v.length < l.length && !v.some((x) => x.nom === "BIGILUA")) v.push({ nom: "BIGILUA", version: versionDe(paquet.bigiui) });
  return v.map(({ nom, version }) => ({ nom, version }));
}
export async function metAJour(wowDir, paquet, { ouvert = jeuOuvert, place = libre, avance, crochet } = {}) {
  await repare(wowDir, { ouvert });
  const l = aMettreAJour(wowDir, paquet);
  if (!l.length) return { ok: true, maj: [] };
  await exigeFerme(wowDir, ouvert);
  const id = Date.now().toString(36), ici = (...p) => path.join(wowDir, ...p);
  for (const x of l) {
    verifiePaquet(x.src, x.nom);
    const actif = `${ACTIF}/${x.nom}`;
    Object.assign(x, { actif, neuf: `Interface/${x.nom}.nouveau-${id}`, ancien: `Interface/${x.nom}.remplace-${id}`, avait: existe(ici(actif)), liste: await inventaire(x.src) });
  }
  const total = l.reduce((s, x) => s + poids(x.liste), 0);
  if (await place(wowDir) < total + MARGE) throw new Refus("ENOSPC", "Place insuffisante sur le disque pour la mise à jour. Rien n'a été changé.");
  let fait = 0;
  await transaction(wowDir, {
    ouvert, crochet, temporaires: l.map((x) => x.neuf), jetables: l.map((x) => x.ancien), echanges: l.map(({ actif, neuf, ancien, avait }) => ({ actif, neuf, ancien, avait })), final: {},
    prepare: async () => {
      for (const x of l) {
        await copie(x.src, ici(x.neuf), x.liste, (n) => { fait += n; avance?.({ etape: `Mise à jour : ${x.nom === "BigiTools" ? x.nom : "BigiUI"}`, part: fait / (total || 1) }); }, crochet);
        if (x.nom === "BigiTools") for (const f of ECRITS) if (existe(ici(x.actif, f))) await fsp.copyFile(ici(x.actif, f), ici(x.neuf, f));
      }
    },
  });
  return { ok: true, maj: annonce(l, paquet) };
}
