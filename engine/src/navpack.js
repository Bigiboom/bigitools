// Cartes de marche pour l'addon : la flèche calcule elle-même le chemin depuis la position du joueur, en jeu, avec le même moteur
// (addon\BigiTools\Nav3D) et les mêmes cartes que l'app (nav3d.js).
// Écrit un addon de données par continent (BigiTools_Nav_EK, _Kalimdor, _Zephras), chargé à la demande : les fichiers de
// engine\data\nav3d tels quels (Polestar, GPL-3.0-or-later), avec leur licence.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { WOW_DIR } from "./paths.js";
import { interfaceDe } from "./interface.js";
import { renomme } from "./files.js";
import { LISTE, fichiersDe } from "./nav3d.js";

const FORMAT = 2; // à augmenter quand packMap écrit autre chose avec les mêmes données
export const NAV_ADDONS = { 0: "BigiTools_Nav_EK", 1: "BigiTools_Nav_Kalimdor", 2991: "BigiTools_Nav_Zephras" };
const TITLES = { 0: "Royaumes de l'Est", 1: "Kalimdor", 2991: "île de Zéphras" };

// chaîne Lua pour des octets quelconques : seuls \0, retour à la ligne, guillemet et barre oblique sont échappés
export function luaBytes(buf) {
  const out = [Buffer.from('"')];
  let from = 0;
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 0 || b === 10 || b === 13 || b === 34 || b === 92) {
      if (i > from) out.push(buf.subarray(from, i));
      out.push(Buffer.from(`\\${String(b).padStart(3, "0")}`));
      from = i + 1;
    }
  }
  if (from < buf.length) out.push(buf.subarray(from));
  out.push(Buffer.from('"'));
  return Buffer.concat(out);
}

// tout ce dont dépendent les fichiers écrits : une seule différence et la carte est refaite
const nomDe = (u) => path.basename(fileURLToPath(u));
export function empreinte(cont, num = interfaceDe(WOW_DIR)) {
  const tailles = fichiersDe(cont).map((f) => [nomDe(f), fs.statSync(f).size]);
  return crypto.createHash("sha1").update(JSON.stringify([FORMAT, num, LISTE.version, tailles])).digest("hex");
}
// la carte en place porte cette empreinte et tous ses fichiers sont là, entiers
function complete(dir, cont) {
  try {
    if (!fs.readFileSync(path.join(dir, `${path.basename(dir)}.toc`), "utf8").includes(`## X-Empreinte: ${empreinte(cont)}`)) return false;
    return fichiersDe(cont).every((f) => fs.statSync(path.join(dir, nomDe(f))).size === fs.statSync(f).size);
  } catch { return false; }
}

// un addon de données pour un continent ; renvoie { dir, files, bytes } ou null sans cartes
export function packMap(cont, addonsDir) {
  const l = fichiersDe(cont);
  if (!l.length || !l.every((f) => fs.existsSync(f))) return null;
  const name = NAV_ADDONS[cont], dir = path.join(addonsDir, name);
  for (const f of fs.readdirSync(addonsDir)) if (f.startsWith(`${name}.`) && f.endsWith(".tmp")) fs.rmSync(path.join(addonsDir, f), { recursive: true, force: true }); // écriture interrompue
  const tmp = `${dir}.${process.pid}.tmp`;
  fs.mkdirSync(tmp, { recursive: true });
  let bytes = 0;
  for (const f of [...l, new URL("LICENSE", l[0]), new URL("CREDITS.md", l[0])]) { const b = fs.readFileSync(f); bytes += b.length; fs.writeFileSync(path.join(tmp, nomDe(f)), b); }
  fs.writeFileSync(path.join(tmp, `${name}.toc`), [`## Interface: ${interfaceDe(WOW_DIR)}`, `## Title: BigiTools - cartes de marche (${TITLES[cont]})`,
    "## Notes: Cartes de marche de la flèche BigiTools, chargées sur ce continent. Cartes de Polestar (GPL-3.0-or-later).",
    "## IconTexture: Interface\\AddOns\\BigiTools\\Icon", "## Author: BigiTools ; cartes de Polestar", `## Version: ${LISTE.version}`, `## X-Empreinte: ${empreinte(cont)}`,
    "## X-License: GPL-3.0-or-later", "## LoadOnDemand: 1", "## Dependencies: BigiTools", "", ...l.map(nomDe), ""].join("\n"));
  // L'ancien dossier ne part qu'une fois le nouveau en place : un fichier retenu un instant par l'antivirus ne prive pas le jeu de cartes.
  const vieux = `${dir}.vieux.tmp`;
  if (fs.existsSync(dir)) renomme(dir, vieux);
  try { renomme(tmp, dir); } catch (e) { try { if (fs.existsSync(vieux)) renomme(vieux, dir); } catch { /* remis au prochain passage */ } throw e; }
  try { fs.rmSync(vieux, { recursive: true, force: true }); } catch { /* effacé au prochain passage */ }
  return { dir, files: l.length, bytes };
}

// toutes les cartes ; refait seulement si les cartes ou l'interface du jeu ont changé, ou si un fichier manque
export function packAll(addonsDir, { force = false } = {}) {
  const out = {};
  for (const cont of Object.keys(NAV_ADDONS).map(Number)) out[cont] = !force && complete(path.join(addonsDir, NAV_ADDONS[cont]), cont) ? { same: true } : packMap(cont, addonsDir);
  return out;
}
