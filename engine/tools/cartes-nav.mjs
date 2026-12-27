// Met à jour le moteur de marche et ses cartes depuis une sortie de Polestar (github.com/fitzforge/polestar, GPL-3.0-or-later).
// Usage : node engine/tools/cartes-nav.mjs "<dossier décompressé qui contient Polestar_Nav, Polestar_Nav_EK et Polestar_Nav_Kalimdor>"
// Écrit : engine/data/nav3d (cartes, licence, crédits) et addon/BigiTools/Nav3D (moteur). Seuls changements : les noms globaux, pour ne
// rien partager avec Polestar s'il est installé, et une ligne d'origine en tête de chaque fichier.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = process.argv[2], N = SRC && path.join(SRC, "Polestar_Nav");
if (!N || !fs.existsSync(path.join(N, "Nav3D"))) { console.error("Indiquer le dossier qui contient Polestar_Nav (0.5.1 ou plus récent)."); process.exit(1); }
const racine = fileURLToPath(new URL("../../", import.meta.url)), DATA = path.join(racine, "engine", "data", "nav3d"), MOTEUR = path.join(racine, "addon", "BigiTools", "Nav3D");
const version = fs.readFileSync(path.join(N, "Polestar_Nav.toc"), "utf8").match(/## Version: *(\S+)/)[1];
const lit = (...p) => fs.readFileSync(path.join(...p), "latin1"); // octets gardés tels quels
const jour = new Date().toLocaleDateString("fr-FR");
const noms = (t) => t.replaceAll("PolestarPathData", "BigiToolsNavData").replaceAll("PolestarNavChokepoints", "BigiToolsNavChokepoints");
const ecrit = (dir, nom, t) => fs.writeFileSync(path.join(dir, nom), t, "latin1");
const origine = (de) => Buffer.from(`-- Repris par BigiTools de Polestar ${version} (${de}, github.com/fitzforge/polestar), GPL-3.0-or-later ; noms globaux chang\u00e9s le ${jour}.\n`, "utf8").toString("latin1");
for (const d of [DATA, MOTEUR]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }

// moteur
const FICHIERS = ["Routing/Costs", "Routing/Doorways", "Nav3D/Scratch", "Nav3D/TileStore", "Nav3D/Spatial", "Nav3D/Raycast", "Nav3D/Funnel", "Nav3D/LocalAStar", "Nav3D/MacroGraph", "Nav3D/Backend3D"];
for (const f of FICHIERS) {
  const t = noms(lit(N, `${f}.lua`)).replace(/^Polestar_NavCosts = .*\r?\n/m, "").replace(/\bPolestar and Polestar\.Nav and Polestar\.Nav\./g, "ns.hote and ns.hote.Nav and ns.hote.Nav.").replace("local P = Polestar\n", "local P = ns.hote\n").replace("local P = Polestar\r\n", "local P = ns.hote\r\n");
  const reste = t.replace(/--.*$/gm, "").match(/\bPolestar\w*/);
  if (reste) throw new Error(`${f} : nom global non repris, ${reste[0]}`);
  ecrit(MOTEUR, `${path.basename(f)}.lua`, origine(`Polestar_Nav/${f}.lua`) + t);
}
// cartes : l'en-tête, avec les ascenseurs, puis les morceaux
const passages = lit(N, "Nav", "Chokepoints.lua"), liste = {};
for (const [cont, dossier] of [[0, "Polestar_Nav_EK"], [1, "Polestar_Nav_Kalimdor"], [2991, "Polestar_Nav/Nav"]]) {
  const bloc = passages.split(`PolestarNavChokepoints[${cont}] = {`)[1]?.split(/\r?\n\}/)[0] || "";
  const ascenseurs = bloc.split(/\r?\n/).filter((l) => l.includes('kind = "lift"'));
  if (ascenseurs.some((l, i) => l !== bloc.split(/\r?\n/).filter((x) => x.trim())[i])) throw new Error(`carte ${cont} : les ascenseurs ne sont plus en tête de liste (les cartes les citent par numéro)`);
  const tete = noms(lit(N, "Nav", `Nav${cont}.lua`)).replace(/^\tpart = .*\r?\n/m, "");
  ecrit(DATA, `Nav${cont}.lua`, `${origine("Polestar_Nav/Nav")}${tete}\nBigiToolsNavChokepoints = BigiToolsNavChokepoints or {}\nBigiToolsNavChokepoints[${cont}] = {\n${ascenseurs.join("\n")}\n}\n`);
  liste[cont] = [`Nav${cont}.lua`];
  for (let i = 1; fs.existsSync(path.join(SRC, dossier, `Nav${cont}_${i}.lua`)); i++) { ecrit(DATA, `Nav${cont}_${i}.lua`, noms(lit(SRC, dossier, `Nav${cont}_${i}.lua`))); liste[cont].push(`Nav${cont}_${i}.lua`); }
  console.log(`carte ${cont} : ${liste[cont].length} fichiers, ${ascenseurs.length} bouts d'ascenseur`);
}
fs.writeFileSync(path.join(DATA, "liste.json"), `${JSON.stringify({ version, fichiers: liste }, null, 1)}\n`);
for (const f of ["LICENSE", "CREDITS.md"]) for (const d of [DATA, MOTEUR]) fs.copyFileSync(path.join(N, f), path.join(d, f));
console.log(`Polestar ${version} : moteur et cartes repris.`);
