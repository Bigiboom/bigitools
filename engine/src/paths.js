import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..", "..");            // ...\BigiTools
// Données : dossier choisi par l'app (BIGITOOLS_DATA : dossier utilisateur chez un nouveau joueur), sinon data du projet
export const DATA_DIR = process.env.BIGITOOLS_DATA || path.join(ROOT, "data");
export const RAW_DIR = path.join(DATA_DIR, "raw");
// Fiches livrées avec BigiTools ; installées par l'installeur, elles sont remplacées à chaque version : les ajouts vont dans KNOW_LOCAL
export const KNOW_DIR = path.join(ROOT, "knowledge");
export const KNOW_LOCAL = /[\\/]resources[\\/]payload$/i.test(ROOT) ? path.join(DATA_DIR, "knowledge") : null;
export const PLAYER_DB = path.join(DATA_DIR, "bigitools.db");   // persos, prix, MP du joueur
export const GAME_DB = path.join(DATA_DIR, "game.db");         // connaissance du jeu

// Dossier du jeu : transmis par l'app (réglage ou détection) ; à défaut, l'emplacement habituel
export const WOW_DIR = process.env.BIGITOOLS_WOW_DIR
  || (process.platform === "darwin" ? "/Applications/World of Warcraft/_forever_" : "C:/Program Files (x86)/World of Warcraft/_forever_");

// Tous les dossiers SavedVariables de compte (un par compte Battle.net)
export function savedVariablesDirs() {
  const acc = path.join(WOW_DIR, "WTF", "Account");
  if (!fs.existsSync(acc)) return [];
  return fs.readdirSync(acc, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "SavedVariables")
    .map((d) => path.join(acc, d.name, "SavedVariables"))
    .filter((p) => fs.existsSync(p));
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });
