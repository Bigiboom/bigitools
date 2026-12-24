import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { PLAYER_DB, GAME_DB } from "./paths.js";

const PLAYER_SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 8000;
CREATE TABLE IF NOT EXISTS character (
  key TEXT PRIMARY KEY, name TEXT, realm TEXT, class TEXT, race TEXT, faction TEXT,
  level INTEGER, updated INTEGER, data TEXT
);
-- Historique : une ligne par section quand elle change
CREATE TABLE IF NOT EXISTS section_history (
  char_key TEXT, section TEXT, t INTEGER, hash TEXT, data TEXT,
  PRIMARY KEY (char_key, section, t)
);
CREATE TABLE IF NOT EXISTS char_event (
  char_key TEXT, t INTEGER, kind TEXT, data TEXT,
  UNIQUE (char_key, t, kind, data)
);
-- Prix HV (Auctionator) : un point par objet et par jour, gardé sans limite
CREATE TABLE IF NOT EXISTS ah_price (
  ah TEXT, item_key TEXT, item_id INTEGER, day INTEGER, low INTEGER, high INTEGER, available INTEGER,
  PRIMARY KEY (ah, item_key, day)
);
CREATE INDEX IF NOT EXISTS ah_price_item ON ah_price (item_id, day);
CREATE TABLE IF NOT EXISTS ah_latest (
  ah TEXT, item_key TEXT, item_id INTEGER, price INTEGER, last_day INTEGER,
  PRIMARY KEY (ah, item_key)
);
CREATE INDEX IF NOT EXISTS ah_latest_item ON ah_latest (item_id, last_day);
-- MP (WIM, BigiUI), gardés sans limite
CREATE TABLE IF NOT EXISTS whisper (
  realm TEXT, character TEXT, contact TEXT, t INTEGER, inbound INTEGER, sender TEXT, msg TEXT,
  UNIQUE (realm, character, contact, t, inbound, msg)
);
CREATE INDEX IF NOT EXISTS whisper_contact ON whisper (contact, t);
-- Cache des infobulles Wowhead (Forever, français)
CREATE TABLE IF NOT EXISTS wh_cache (kind TEXT, id INTEGER, json TEXT, fetched INTEGER, PRIMARY KEY (kind, id));
-- Fiche joueur : préférences, corrections et faits retenus d'une session à l'autre (char_key NULL = tous les persos)
CREATE TABLE IF NOT EXISTS player_note (
  id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, char_key TEXT, kind TEXT, text TEXT, source TEXT
);
CREATE TABLE IF NOT EXISTS ingest_state (file TEXT PRIMARY KEY, mtime INTEGER, size INTEGER, t INTEGER);
-- Journaux du jeu (Logs\\) : fichiers déjà lus, sessions de jeu par perso (bilan de combat en JSON), butin reçu
CREATE TABLE IF NOT EXISTS log_file (file TEXT PRIMARY KEY, mtime INTEGER, size INTEGER, offset INTEGER);
CREATE TABLE IF NOT EXISTS play_session (char_key TEXT, start INTEGER, end INTEGER, source TEXT, file TEXT, data TEXT, PRIMARY KEY (char_key, start, source));
CREATE INDEX IF NOT EXISTS play_session_t ON play_session (start, end);
CREATE TABLE IF NOT EXISTS loot (char_key TEXT, t INTEGER, item_id INTEGER, name TEXT, count INTEGER, rang INTEGER DEFAULT 0, UNIQUE (t, name, count, rang));
-- personnages retirés par le joueur, ou renommés : ignorés tant qu'ils ne sont pas rejoués
CREATE TABLE IF NOT EXISTS retire (key TEXT PRIMARY KEY, updated INTEGER);
CREATE TABLE IF NOT EXISTS renomme (vieux TEXT PRIMARY KEY, neuf TEXT);
`;

// base illisible (coupure de courant, disque plein) : mise de côté sous un autre nom, jamais supprimée, puis refaite depuis les
// fichiers de l'addon. Les autres erreurs (fichier occupé, droits) remontent telles quelles.
const damaged = (e) => e.errcode === 11 || e.errcode === 26 || /malformed|not a database/i.test(e.message);
function openOrRebuild() {
  for (let again = false; ; again = true) {
    let db;
    try { db = new DatabaseSync(PLAYER_DB, { timeout: 8000 }); db.exec(PLAYER_SCHEMA); return db; }
    catch (e) {
      try { db?.close(); } catch { /* jamais ouverte */ }
      if (again || !damaged(e)) throw e;
      const aside = `${PLAYER_DB}.abimee-${new Date().toISOString().replace(/[:.]/g, "-")}`;
      for (const s of ["", "-wal", "-shm"]) if (fs.existsSync(PLAYER_DB + s)) fs.renameSync(PLAYER_DB + s, aside + s);
      process.stderr.write(`base du joueur illisible (${e.message}) : gardée dans ${aside}, une nouvelle est créée\n`);
    }
  }
}
export function openPlayerDB() {
  const db = openOrRebuild();
  // migrations : colonnes ajoutées après coup (une base plus ancienne les reçoit ici)
  const cols = (t) => db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
  if (!cols("whisper").includes("char_key")) { try { db.exec("ALTER TABLE whisper ADD COLUMN char_key TEXT"); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  if (!cols("loot").includes("rang")) { // butins identiques dans la même seconde : la clé unique change, la table est refaite
    try { db.exec(`BEGIN IMMEDIATE; CREATE TABLE loot2 (char_key TEXT, t INTEGER, item_id INTEGER, name TEXT, count INTEGER, rang INTEGER DEFAULT 0, UNIQUE (t, name, count, rang));
      INSERT INTO loot2 SELECT char_key, t, item_id, name, count, 0 FROM loot; DROP TABLE loot; ALTER TABLE loot2 RENAME TO loot; COMMIT`); }
    catch (e) { try { db.exec("ROLLBACK"); } catch { /* rien d'ouvert */ } if (!cols("loot").includes("rang")) throw e; } // déjà refaite par un autre processus
  }
  db.exec("CREATE INDEX IF NOT EXISTS whisper_char ON whisper (char_key, contact, t)");
  return db;
}

export function openPlayerDBReadOnly() {
  return new DatabaseSync(PLAYER_DB, { readOnly: true });
}

export const NO_GAME_DB = "Base du jeu absente. À construire dans Réglages, « Vérifier l'installation ».";
// Fichier vide, tronqué (plus court que la taille écrite dans son en-tête) ou sans ses tables : erreur
function ouvreJeu(readOnly) {
  const n = Buffer.alloc(32), fd = fs.openSync(GAME_DB, "r"), size = fs.statSync(GAME_DB).size;
  try { fs.readSync(fd, n, 0, 32, 0); } finally { fs.closeSync(fd); }
  const page = n.readUInt16BE(16);
  if (size < 100 || size < (page === 1 ? 65536 : page) * n.readUInt32BE(28)) throw new Error("not a database (fichier tronqué)");
  const db = new DatabaseSync(GAME_DB, { readOnly });
  try { if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'quest'").get()) throw new Error("not a database (tables absentes)"); } catch (e) { db.close(); throw e; }
  return db;
}
export function gameDBSaine() { try { ouvreJeu(true).close(); return true; } catch (e) { return !damaged(e); } }
export function openGameDB({ readOnly = false } = {}) {
  if (!fs.existsSync(GAME_DB)) throw new Error(NO_GAME_DB);
  try { return ouvreJeu(readOnly); } catch (e) {
    if (!damaged(e)) throw e;
    // base abîmée : mise de côté, la construction automatique repart de zéro
    for (const s of ["", "-wal", "-shm"]) if (fs.existsSync(GAME_DB + s)) try { fs.renameSync(GAME_DB + s, `${GAME_DB}.abimee${s}`); }
      catch { throw new Error("Base du jeu abîmée et encore utilisée. Elle est reconstruite automatiquement ; sinon, fermer BigiTools puis le relancer."); }
    process.stderr.write(`base du jeu illisible (${e.message}) : à reconstruire\n`);
    throw new Error(NO_GAME_DB);
  }
}

export function tx(db, fn) {
  db.exec("BEGIN");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    try { db.exec("ROLLBACK"); } catch { /* déjà annulée par SQLite : l'erreur d'origine compte */ }
    throw e;
  }
}
