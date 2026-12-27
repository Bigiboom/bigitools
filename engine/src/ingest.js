// Lit les SavedVariables (BigiTools, Auctionator, WIM, BigiUI) et les range dans bigitools.db.
// Tout est cumulatif : rien n'est jamais effacé de la base.
import { saveFromGame } from "./dungeon-journal.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parseSavedVariables, LuaReader, asList } from "./lua.js";
import { decodeCBOR } from "./cbor.js";
import { openPlayerDB, tx } from "./db.js";
import { saveFile } from "./files.js";
import { suitRenommage } from "./guides.js";
import { savedVariablesDirs, DATA_DIR } from "./paths.js";

// JSON à clés triées : même contenu => même empreinte, quel que soit l'ordre Lua
export function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + stableStringify(v[k])).join(",") + "}";
}
export function luaKeyed(v) {
  if (!Array.isArray(v)) return v;
  return Object.fromEntries(v.map((x, i) => [i + 1, x]).filter(([, x]) => x !== null && x !== undefined));
}
const sha1 = (s) => crypto.createHash("sha1").update(s).digest("hex");

// Section d'historique -> (champs du snapshot, clé d'horodatage dans c.ts)
// Client anglais, allemand… : classe et métiers rangés sous leur nom français, celui qu'attend tout le reste de BigiTools.
// Les identifiants relevés par l'addon (classFile, skillID) ne dépendent pas de la langue.
const CLASSES_FR = { MAGE: ["Mage"], WARRIOR: ["Guerrier", "Guerrière"], PALADIN: ["Paladin"], HUNTER: ["Chasseur", "Chasseresse"], ROGUE: ["Voleur", "Voleuse"], PRIEST: ["Prêtre", "Prêtresse"],
  SHAMAN: ["Chaman", "Chamane"], WARLOCK: ["Démoniste"], DRUID: ["Druide", "Druidesse"] };
const METIERS_FR = { 171: "Alchimie", 164: "Forge", 333: "Enchantement", 202: "Ingénierie", 165: "Travail du cuir", 197: "Couture", 185: "Cuisine", 129: "Secourisme", 186: "Minage", 182: "Herboristerie", 393: "Dépeçage", 356: "Pêche" };
// Un métier enregistré dans une autre langue que celle d'aujourd'hui n'a plus d'identifiant à côté : noms anglais et allemands.
const METIERS_AUTRES = Object.entries({ 171: "Alchemy,Alchemie", 164: "Blacksmithing,Schmiedekunst", 333: "Enchanting,Verzauberkunst", 202: "Engineering,Ingenieurskunst", 165: "Leatherworking,Lederverarbeitung",
  197: "Tailoring,Schneiderei", 185: "Cooking,Kochkunst", 129: "First Aid,Erste Hilfe", 186: "Mining,Bergbau", 182: "Herbalism,Kräuterkunde", 393: "Skinning,Kürschnerei", 356: "Fishing,Angeln" })
  .flatMap(([id, l]) => l.split(",").map((n) => [n, METIERS_FR[id]]));
export function enFrancais(c) {
  const r = { ...c }, noms = CLASSES_FR[c.classFile];
  if (noms && !noms.includes(c.class)) r.class = noms[0];
  if (Array.isArray(c.skills)) {
    const vers = new Map(METIERS_AUTRES);
    r.skills = c.skills.map((s) => { const n = METIERS_FR[s?.id]; if (!n || n === s.name) return s; vers.set(s.name, n); return { ...s, name: n }; });
    if (c.professions && !Array.isArray(c.professions)) {
      r.professions = {}; // langue du jeu changée : « Alchemy » et « Alchimie » ensemble, le relevé le plus récent compte
      for (const [n, v] of Object.entries(c.professions)) { const k = vers.get(n) || n, a = r.professions[k]; if (!a || (v?.t || 0) >= (a.t || 0)) r.professions[k] = v; }
    }
  }
  return r;
}
const SECTIONS = {
  identity: { pick: (c) => ({ name: c.name, realm: c.realm, class: c.class, race: c.race, faction: c.faction,
    level: c.level, guild: c.guild ?? null, bind: c.bind ?? null }), ts: "identity" },
  xp: { pick: (c) => c.xp ?? null, ts: "identity" },
  money: { pick: (c) => c.money ?? null, ts: "identity" },
  position: { pick: (c) => c.position ?? null, ts: "position" },
  equipment: { pick: (c) => c.equipment ?? null, ts: "equipment" },
  bags: { pick: (c) => c.bags ?? null, ts: "bags" },
  bank: { pick: (c) => c.bank ?? null, ts: "bank" },
  mail: { pick: (c) => c.mail ?? null, ts: "mail" },
  quests: { pick: (c) => (c.quests ? { list: c.quests, collapsed: c.questsCollapsedHeaders ?? [] } : null), ts: "quests" },
  completedQuests: { pick: (c) => c.completedQuests ?? null, ts: "completed" },
  reputations: { pick: (c) => c.reputations ?? null, ts: "reputations" },
  skills: { pick: (c) => c.skills ?? null, ts: "skills" },
  talents: { pick: (c) => c.talents ?? null, ts: "talents" },
  spells: { pick: (c) => c.spells ?? null, ts: "spells" },
  professions: { pick: (c) => c.professions ?? null, ts: "professions" },
  stats: { pick: (c) => c.stats ?? null, ts: "stats" },
};

const cleEtat = (file) => file + "#4"; // à augmenter quand la lecture change : chaque fichier est alors relu une fois après la mise à jour
function fileChanged(db, file, force) {
  const st = fs.statSync(file), row = etatImport(db, file);
  const mtime = Math.floor(st.mtimeMs);
  if (!force && row && row.mtime === mtime && row.size === st.size) return null;
  const mark = () => db.prepare("INSERT OR REPLACE INTO ingest_state VALUES (?, ?, ?, ?)").run(cleEtat(file), mtime, st.size, Date.now());
  mark.premier = !row;
  return mark;
}
// dernier import réussi d'un fichier (mtime : version du fichier réellement lue), ou null
export const etatImport = (db, file) => db.prepare("SELECT mtime, size, t FROM ingest_state WHERE file = ?").get(cleEtat(file)) || null;

// ---------------------------------------------------------------- BigiTools
// plus compté ni listé ; son historique reste dans la base
export function retirePerso(db, key, updated) {
  const u = Math.max(updated || 0, db.prepare("SELECT updated FROM character WHERE key = ?").get(key)?.updated || 0);
  db.prepare("INSERT INTO retire VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET updated = max(updated, excluded.updated)").run(key, u);
  return Number(db.prepare("DELETE FROM character WHERE key = ?").run(key).changes) > 0;
}
function ingestBigiTools(db, file) {
  const sv = parseSavedVariables(fs.readFileSync(file, "utf8"));
  const g = sv.BigiToolsDB || sv.GrimoireDB; // GrimoireDB : ancien nom de l'addon (avant décembre 2026)
  if (!g || !g.chars) return { chars: 0 };
  // quêtes de donjon de l'addon Dungeon Journal, copiées en jeu par l'addon BigiTools
  let journal = false;
  try { journal = saveFromGame(g.journal); } catch {}
  // prix chez les maîtres (formations, recettes), relevés par l'addon à l'ouverture d'un maître : gardés pour le plan des métiers
  if (g.trainer && typeof g.trainer === "object") {
    try {
      const f = path.join(DATA_DIR, "trainer-costs.json");
      let old = {};
      if (fs.existsSync(f)) { const t = fs.readFileSync(f, "utf8"); try { const o = JSON.parse(t); if (o && typeof o === "object") old = o; } catch { /* fichier abîmé : refait avec les relevés du jeu */ } }
      const bad = /\|(available|unavailable|used)$/; // relevés de l'addon jusqu'à 0.16 : l'état lu à la place du rang
      for (const k of Object.keys(old)) if (bad.test(k)) delete old[k];
      for (const [k, v] of Object.entries(g.trainer)) if (v && !bad.test(k) && typeof v.cost === "number" && (!old[k] || (v.at || 0) >= (old[k].at || 0))) old[k] = v;
      saveFile(f, JSON.stringify(old));
    } catch { /* fichier occupé : au prochain passage */ }
  }
  // position et format de la bande de pixels (menu de l'addon) : l'app sait où la lire après le /reload
  if (g.liveGeo && typeof g.liveGeo === "object") { try { saveFile(path.join(DATA_DIR, "live-geo.json"), JSON.stringify({ ...g.liveGeo, readAt: Date.now() })); } catch {} }
  const lastHash = db.prepare("SELECT hash FROM section_history WHERE char_key = ? AND section = ? ORDER BY t DESC LIMIT 1");
  const insHist = db.prepare("INSERT OR IGNORE INTO section_history VALUES (?, ?, ?, ?, ?)");
  const insEv = db.prepare("INSERT OR IGNORE INTO char_event VALUES (?, ?, ?, ?)");
  const lastGood = db.prepare("SELECT data FROM section_history WHERE char_key = ? AND section = ? ORDER BY t DESC LIMIT 12");
  const upChar = db.prepare(`INSERT INTO character VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET name=excluded.name, realm=excluded.realm, class=excluded.class, race=excluded.race,
    faction=excluded.faction, level=excluded.level, updated=excluded.updated, data=excluded.data
    WHERE excluded.updated >= character.updated`);
  // Même relevé relu (bouton des réglages, nouvelle version) : ce que la liaison directe a apporté depuis est plus récent, il reste.
  const enBase = db.prepare("SELECT updated, data FROM character WHERE key = ?");
  const gardeDirect = (key, c, s) => {
    const r = enBase.get(key); if (!r || r.updated !== (c.updated ?? 0)) return s;
    let d; try { d = JSON.parse(r.data); } catch { return s; }
    const o = { ...s, ts: { ...s.ts } };
    for (const [marque, sections] of [["liveBags", ["bags"]], ["liveQuests", ["quests", "completedQuests"]], ["liveSkills", ["skills", "spells"]]])
      if ((d.ts?.[marque] || 0) > r.updated) for (const x of [...sections, marque]) { const [de, vers] = x === marque ? [d.ts, o.ts] : [d, o]; if (de[x] !== undefined) vers[x] = de[x]; if (d.ts[x] !== undefined) o.ts[x] = d.ts[x]; }
    return o;
  };
  let changes = 0;
  // renommé : même identifiant de personnage, deux noms dans le fichier. Seul le plus récent compte, avec tout l'historique de l'ancien.
  const parGuid = new Map(), renommes = [];
  for (const [key, c] of Object.entries(g.chars)) {
    if (!c?.guid) continue;
    const vu = parGuid.get(c.guid);
    if (!vu) parGuid.set(c.guid, key);
    else { const [vieux, neuf] = (g.chars[vu].updated || 0) > (c.updated || 0) ? [key, vu] : [vu, key]; parGuid.set(c.guid, neuf); renommes.push([vieux, neuf]); }
  }
  const retire = db.prepare("SELECT updated FROM retire WHERE key = ?"), revenu = db.prepare("DELETE FROM retire WHERE key = ?");
  tx(db, () => {
    for (const [vieux] of renommes) retirePerso(db, vieux, g.chars[vieux].updated);
    for (const [key, c] of Object.entries(g.chars)) {
      const parti = retire.get(key); // retiré par le joueur ou renommé : revient s'il est rejoué
      if (parti) { if ((c.updated || 0) <= parti.updated) continue; revenu.run(key); }
      const realm = key.includes("-") ? key.slice(key.indexOf("-") + 1) : c.realm;
      const { events, ...snapshot } = enFrancais(c);
      snapshot.realm = realm;
      // Les tables Lua par emplacement (1 = tête…) arrivent en tableau JS (index 0) : on remet les vraies clés
      for (const f of ["equipment", "durability"]) if (snapshot[f]) snapshot[f] = luaKeyed(snapshot[f]);
      // texte d'objectif brut du jeu : « Sanglier tacheté : 0/10 |4personnage tué:personnages tués; » -> code de pluriel retiré
      for (const q of Array.isArray(snapshot.quests) ? snapshot.quests : []) for (const o of q?.objectives || [])
        if (o && typeof o.text === "string" && o.text.includes("|4")) { o.kill = o.kill || /\|4[^;]*tué/i.test(o.text); o.text = o.text.replace(/\s*\|4[^:;]*:[^;]*;/g, "").trim(); }
      // Addon < 0.4.1 : le sac de composants (emplacement 5 du client Forever) était rangé dans la banque. On le remet dans les sacs.
      const rb = snapshot.bank && !Array.isArray(snapshot.bank) ? snapshot.bank["5"] : null;
      if (rb) {
        if (snapshot.bags && !Array.isArray(snapshot.bags) && !snapshot.bags["5"]) snapshot.bags = { ...snapshot.bags, 5: rb };
        const { 5: _moved, ...bank } = snapshot.bank; // l'emplacement 5 n'est jamais un sac de banque
        snapshot.bank = bank;
      }
      // Relevé pris pendant la déconnexion : le jeu renvoie déjà 0 pour l'XP maximale et l'or (addon < 0.10.5).
      // Avant le niveau 60, une XP maximale à 0 est impossible : on reprend la dernière XP et le dernier or valables.
      if ((snapshot.level || 0) > 0 && (snapshot.level || 0) < 60 && snapshot.xp && !snapshot.xp.max) {
        const good = (sec, ok) => { for (const r of lastGood.all(key, sec)) { try { const v = JSON.parse(r.data); if (ok(v)) return v; } catch {} } return undefined; };
        const xp = good("xp", (v) => v && v.max > 0);
        if (xp) { snapshot.xp = xp; const m = good("money", (v) => typeof v === "number" && v > 0); if (m !== undefined && !snapshot.money) snapshot.money = m; }
      }
      upChar.run(key, c.name ?? null, realm, snapshot.class ?? null, c.race ?? null, c.faction ?? null,
        c.level ?? null, c.updated ?? 0, JSON.stringify(gardeDirect(key, c, snapshot)));
      for (const [section, def] of Object.entries(SECTIONS)) {
        const value = def.pick(snapshot);
        if (value === null || value === undefined) continue;
        const json = stableStringify(value);
        const hash = sha1(json);
        const prev = lastHash.get(key, section);
        if (prev && prev.hash === hash) continue;
        const t = (c.ts && c.ts[def.ts]) || c.updated || Math.floor(Date.now() / 1000);
        insHist.run(key, section, t, hash, json);
        changes++;
      }
      for (const ev of asList(events)) {
        const { t, kind, ...rest } = ev;
        insEv.run(key, t ?? 0, kind ?? "?", stableStringify(rest));
      }
    }
    // objectif et notes : le nouveau nom garde les siens s'il en a déjà
    if (renommes.length) db.exec("CREATE TABLE IF NOT EXISTS goal (char_key TEXT PRIMARY KEY, kind TEXT, target TEXT, label TEXT, t INTEGER)");
    for (const [vieux, neuf] of renommes) { db.prepare("INSERT OR REPLACE INTO renomme VALUES (?, ?)").run(vieux, neuf); db.prepare("UPDATE renomme SET neuf = ? WHERE neuf = ?").run(neuf, vieux); }
    db.exec("DELETE FROM renomme WHERE vieux = neuf OR vieux IN (SELECT key FROM character)");
    for (const [vieux, neuf] of renommes) { for (const t of ["goal", "player_note"]) db.prepare(`UPDATE OR IGNORE ${t} SET char_key = ? WHERE char_key = ?`).run(neuf, vieux); db.prepare("DELETE FROM goal WHERE char_key = ?").run(vieux); }
    for (const [vieux, neuf] of renommes) for (const t of ["section_history", "char_event", "play_session", "loot", "whisper"]) db.prepare(`UPDATE OR IGNORE ${t} SET char_key = ? WHERE char_key = ?`).run(neuf, vieux);
  });
  for (const [vieux, neuf] of renommes) suitRenommage(vieux, neuf);
  return { chars: Object.keys(g.chars).length, sectionChanges: changes, journal };
}

// ---------------------------------------------------------------- Auctionator
function auctionatorItems(realmData) {
  if (!realmData || typeof realmData !== "object") return {};
  if (!realmData.serialized) return realmData;
  const out = {};
  for (const [k, part] of Object.entries(realmData)) {
    if (!/^\d+$/.test(k)) continue;
    const items = typeof part === "string" ? decodeCBOR(Buffer.from(part, "latin1")) : part;
    Object.assign(out, items);
  }
  return out;
}

const dayMap = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

function ingestAuctionator(db, file) {
  const sv = parseSavedVariables(fs.readFileSync(file, "latin1"), { bytes: true });
  const pdb = sv.AUCTIONATOR_PRICE_DATABASE;
  if (!pdb) return { items: 0 };
  const insPrice = db.prepare(`INSERT INTO ah_price VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(ah, item_key, day) DO UPDATE SET low=excluded.low, high=excluded.high,
    available=COALESCE(excluded.available, ah_price.available)`);
  const upLatest = db.prepare(`INSERT INTO ah_latest VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(ah, item_key) DO UPDATE SET price=excluded.price, last_day=excluded.last_day
    WHERE excluded.last_day >= ah_latest.last_day`);
  let items = 0, points = 0;
  tx(db, () => {
    for (const [ah, realmData] of Object.entries(pdb)) {
      if (ah.startsWith("__")) continue;
      for (const [itemKey, d] of Object.entries(auctionatorItems(realmData))) {
        if (!d || typeof d !== "object") continue;
        const m = /(\d+)/.exec(itemKey);
        const itemId = m ? Number(m[1]) : null;
        const h = dayMap(d.h), l = dayMap(d.l), a = dayMap(d.a);
        const days = new Set([...Object.keys(h), ...Object.keys(l)]);
        let lastDay = 0;
        for (const day of days) {
          const low = l[day] ?? h[day] ?? null;
          const high = h[day] ?? l[day] ?? null;
          insPrice.run(ah, itemKey, itemId, Number(day), low, high, a[day] ?? null);
          lastDay = Math.max(lastDay, Number(day));
          points++;
        }
        if (typeof d.m === "number") upLatest.run(ah, itemKey, itemId, d.m, lastDay);
        items++;
      }
    }
  });
  return { items, points };
}

// ---------------------------------------------------------------- WIM (MP)
export const AMI_BNET = "Ami Battle.net"; // ami dont le journal du jeu ne donne pas le nom
function parseBlob(blob) {
  if (typeof blob !== "string" || !blob) return null;
  try {
    return new LuaReader(blob.replace(/^\s*return\s+/, "")).readValue();
  } catch {
    return null;
  }
}

// Deux écritures du même contact : « Prénom », « Prénom Nom », « Prénom-Royaume »
export function memeContact(a, b) {
  const p = (s) => { const [, x, sep, y] = /^([^ -]*)([ -]?)(.*)$/s.exec(String(s || "").trim().toLowerCase()); return [x, sep, y.replace(/\s+/g, "")]; };
  const [x, sx, rx] = p(a), [y, sy, ry] = p(b);
  return x === y && (!rx || !ry || sx !== sy || rx === ry);
}
// Tous les personnages du compte, relevés ou non : le jeu garde un dossier « Prénom-Nom » pour chacun (WTF\Account\<compte>\<royaume>).
function dossiersDuJeu() {
  const vus = new Set(), sous = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && x.name !== "SavedVariables").map((x) => x.name); } catch { return []; } };
  for (const sv of savedVariablesDirs()) { const c = path.dirname(sv); for (const r of sous(c)) for (const n of sous(path.join(c, r))) vus.add(n.includes("-") ? n : `${n}-${r.replace(/\s+/g, "")}`); }
  return [...vus].sort();
}
// Personnages connus, anciens noms compris (vers : clé actuelle). serveur : relevé par l'addon. releve : déjà dans l'app, même retiré ensuite.
// jeu : le jeu a un dossier à son nom.
export function connus(db) {
  const l = db.prepare("SELECT key, data FROM character").all().map((r) => { let s = null; try { s = JSON.parse(r.data).serveur || null; } catch { /* relevé illisible */ } return { key: r.key, vers: r.key, serveur: s, releve: true }; });
  const par = new Map(l.map((p) => [p.key, p]));
  for (const { vieux, neuf } of db.prepare("SELECT vieux, neuf FROM renomme").all()) if (!par.has(vieux) && par.has(neuf)) l.push({ key: vieux, vers: neuf, serveur: par.get(neuf).serveur, releve: true });
  const deja = new Set(l.map((p) => p.key)), ajoute = (key, o) => { if (!deja.has(key)) { deja.add(key); l.push({ key, vers: key, serveur: null, ...o }); } };
  for (const { key } of db.prepare("SELECT key FROM retire").all()) ajoute(key, { releve: true }); // retiré de l'app : ses messages restent les siens
  const jeu = dossiersDuJeu(), la = new Set(jeu);
  for (const key of jeu) ajoute(key, { releve: false });
  for (const p of l) p.jeu = la.has(p.key);
  return l;
}
// Personnages que peut désigner une messagerie (royaume + nom ; nom court, « Nom-Suite » ou « Nom Suite »). Un nom complet ou un royaume
// connu fait foi : un personnage pas encore relevé n'est jamais remplacé par un homonyme.
const plat = (s) => String(s || "").toLowerCase().replace(/[\s'’-]+/g, ""), suite = (k) => plat(k.slice(k.split("-")[0].length));
export function possibles(persos, realm, nom) {
  const n = String(nom || "").trim().replace(/\s+/g, "-"), court = n.split("-")[0];
  const cles = (l) => [...new Set(l.map((p) => p.vers))];
  if (!n) return [];
  const entier = persos.filter((p) => p.key === n);
  if (entier.length || n !== court) return cles(entier);
  const l = persos.filter((p) => p.key.split("-")[0] === court), r = realm === "BigiUI" ? "" : plat(realm); // « BigiUI » : royaume non dit
  if (!r) return cles(l);
  const exact = l.filter((p) => suite(p.key) === r);
  if (exact.length || persos.some((p) => suite(p.key) === r)) return cles(exact);
  return cles(l.filter((p) => !p.serveur || plat(p.serveur) === r));
}
// À qui est cette messagerie ? seul : clé certaine, sinon null ; l : personnages possibles, à départager par l'heure de jeu.
// Un prénom sans royaume ne suffit que si le jeu n'a qu'un seul personnage de ce prénom : « le seul connu de l'app » n'est pas une preuve.
// Avec un royaume, il faut qu'un de ces personnages y soit pour de bon, ou soit le seul de ce prénom dans le jeu : sinon le message attend.
export function designe(persos, realm, nom) {
  const l = possibles(persos, realm, nom), releves = new Set(persos.filter((p) => p.releve).map((p) => p.vers));
  const complet = /[\s-]/.test(String(nom || "").trim()) || persos.some((p) => p.key === nom), sansRoyaume = !realm || realm === "BigiUI", r = plat(realm);
  if (!complet && !sansRoyaume && !persos.some((p) => l.includes(p.vers) && (suite(p.key) === r || plat(p.serveur) === r || (l.length === 1 && p.jeu)))) return { seul: null, l: [] };
  if (l.length !== 1) return { seul: null, l: l.filter((k) => releves.has(k)) };
  if (!releves.has(l[0])) return { seul: null, l: [] }; // pas encore relevé : le message attend son arrivée
  return { seul: complet || !sansRoyaume || persos.some((p) => p.vers === l[0] && p.jeu) ? l[0] : null, l };
}
function ingestWim(db, file, premier) {
  const sv = parseSavedVariables(fs.readFileSync(file, "utf8"));
  const persos = connus(db);
  // aussi les messages déjà en base, rangés jusqu'à la 1.0.6 chez le personnage connecté à cette heure-là
  const range = db.prepare("UPDATE whisper SET char_key = ?1 WHERE realm = ?2 AND character = ?3 AND char_key IS NOT ?1");
  const ins = db.prepare("INSERT OR IGNORE INTO whisper (realm, character, contact, t, inbound, sender, msg) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const libere = db.prepare("UPDATE whisper SET char_key = NULL WHERE realm = ?1 AND character = ?2 AND char_key IS NOT NULL AND char_key NOT IN (SELECT value FROM json_each(?3))"); // personnage inconnu : jamais chez un autre
  // le journal du jeu a pu être lu avant WIM : la ligne du même message (3 s près, un pour un) laisse sa place. premier : doublons d'avant la 1.0.9.
  const journal = new Map(), retire = db.prepare("DELETE FROM whisper WHERE rowid = ?");
  for (const j of db.prepare("SELECT rowid, contact, t, inbound, msg FROM whisper WHERE realm = 'journal' AND character = ''").all()) { const k = `${j.inbound}|${j.msg}`; if (journal.has(k)) journal.get(k).push(j); else journal.set(k, [j]); }
  const double = (convo, r) => {
    const t = r.time ?? 0, l = journal.get(`${r.inbound ? 1 : 0}|${r.msg}`) || [];
    const j = l.filter((x) => Math.abs(x.t - t) <= 3 && (memeContact(x.contact, convo) || (x.contact === AMI_BNET && convo.includes("#")))).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
    if (j) { retire.run(j.rowid); l.splice(l.indexOf(j), 1); n--; }
  };
  let n = 0;
  const vus = new Set();
  const addConvo = (realm, character, convo, tbl) => {
    for (const r of asList(tbl)) {
      if (!r || typeof r !== "object" || typeof r.msg !== "string") continue;
      const res = ins.run(realm, character, convo, r.time ?? 0, r.inbound ? 1 : 0, r.from ?? null, r.msg);
      n += Number(res.changes);
      if (res.changes || premier) double(convo, r);
    }
  };
  tx(db, () => {
    for (const [realm, chars] of Object.entries(sv.WIM3_History || {})) {
      if (!chars || typeof chars !== "object") continue;
      for (const [character, convos] of Object.entries(chars)) {
        if (!convos || typeof convos !== "object") continue;
        for (const [convo, tbl] of Object.entries(convos)) addConvo(realm, character, convo, tbl);
        vus.add(`${realm}\n${character}`);
      }
    }
    for (const [realm, chars] of Object.entries(sv.WIM3_HistoryArchive || {})) {
      if (!chars || typeof chars !== "object") continue;
      for (const [character, entry] of Object.entries(chars)) {
        if (!entry || typeof entry !== "object") continue;
        const whole = parseBlob(entry.blob);
        if (whole && typeof whole === "object") {
          for (const [convo, tbl] of Object.entries(whole)) addConvo(realm, character, convo, tbl);
        }
        if (entry.convos && typeof entry.convos === "object") {
          for (const [convo, blob] of Object.entries(entry.convos)) addConvo(realm, character, convo, parseBlob(blob));
        }
        vus.add(`${realm}\n${character}`);
      }
    }
    for (const v of vus) { const [realm, character] = v.split("\n"), { seul, l } = designe(persos, realm, character); if (seul) range.run(seul, realm, character); else libere.run(realm, character, JSON.stringify(l)); }
  });
  return { newMessages: Math.max(0, n) };
}

// ---------------------------------------------------------------- BigiUI (MP) : addon BIGILUA, qui remplace WIM
// messages[clé] = { nom, bnet, l = { { t, m = 1 si envoyé, s = texte, p = nom court du perso, k = sa clé complète (facultative) } } } ; i = 1 : ligne d'interface.
// L'historique repris de WIM est déjà connu par WIM.lua, et un message peut venir du journal du jeu : reconnu à 3 s près, jamais doublé.
// Deux personnages (ou deux comptes) qui reçoivent le même texte au même instant ont chacun le leur.
function ingestBigiUI(db, file) {
  const sv = parseSavedVariables(fs.readFileSync(file, "utf8")).BIGILUA_DB;
  if (!sv?.messages || typeof sv.messages !== "object") return { newMessages: 0 };
  const realm = typeof sv.royaume === "string" && sv.royaume ? sv.royaume : "BigiUI";
  const first = (contact) => String(contact || "").split(/[ #-]/)[0].toLowerCase();
  const id = (contact, inbound, msg) => `${first(contact)}|${inbound}|${msg}`;
  const known = new Map(); // message -> exemplaires déjà en base : heure, clé, nom court ; libre : ligne du journal du jeu, au personnage deviné d'après l'heure
  const garde = (k, e) => { const l = known.get(k); if (l) l.push(e); else known.set(k, [e]); };
  const court = (n) => String(n || "").split(/[ -]/)[0].toLowerCase();
  for (const r of db.prepare("SELECT rowid, realm, contact, t, inbound, msg, char_key, character FROM whisper").all()) garde(id(r.contact, r.inbound, r.msg), { rowid: r.rowid, t: r.t, k: r.char_key, p: court(r.character || r.char_key), qui: r.contact, libre: r.realm === "journal" && !r.character });
  const memePerso = (a, k, p) => a.libre || (a.k && k ? a.k === k : !a.p || !p || a.p === p);
  const chars = new Map(connus(db).filter((c) => c.releve).map((c) => [c.key, c.vers]));
  const ins = db.prepare("INSERT OR IGNORE INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const attribue = db.prepare("UPDATE whisper SET char_key = ?1, character = CASE WHEN character = '' THEN ?2 ELSE character END WHERE rowid = ?3");
  let n = 0;
  tx(db, () => {
    for (const [key, c] of Object.entries(sv.messages)) {
      if (!c || typeof c !== "object") continue;
      const contact = c.bnet && key.startsWith("bn:") ? key.slice(3) : typeof c.nom === "string" && c.nom ? c.nom : key;
      for (const r of asList(c.l)) {
        if (!r || typeof r !== "object" || r.i || typeof r.s !== "string" || typeof r.t !== "number") continue;
        const inbound = r.m === 1 ? 0 : 1;
        // clé d'un personnage pas encore relevé : gardée telle quelle, le message lui revient quand il arrive
        const k = chars.get(r.k) || null, inconnu = !k && typeof r.k === "string" && r.k ? r.k : null, p = court(k ? r.k : inconnu || r.p), cle = id(contact, inbound, r.s);
        // un pour un, l'heure la plus proche d'abord : le même texte envoyé deux fois de suite compte deux fois
        const ordre = (x) => (x.k && x.k === k ? 0 : x.libre ? 20 : 10) + Math.abs(x.t - r.t);
        const e = (known.get(cle) || []).filter((x) => !x.pris && Math.abs(x.t - r.t) <= 3 && memePerso(x, k, p) && memeContact(x.qui, contact)).sort((a, b) => ordre(a) - ordre(b))[0];
        if (e) {
          e.pris = true; // exemplaire sans personnage (journal du jeu) : c'est désormais celui de ce personnage, il ne compte pas pour un autre
          if (e.libre ? p : k && !e.k) { attribue.run(k, k || r.p, e.rowid); e.k = k; e.p = p; e.libre = false; }
          continue;
        }
        // p seul est ambigu (plusieurs persos au même nom court) : sans k, perso retrouvé d'après les sessions de jeu (logs.js)
        const pose = (qui) => ins.run(realm, qui, contact, r.t, inbound, inbound ? contact : "moi", r.s, k);
        let res = pose(inconnu || (typeof r.p === "string" ? r.p : ""));
        if (!res.changes && k) res = pose(k); // même nom court, même seconde, autre personnage
        n += Number(res.changes);
        if (res.changes) garde(cle, { rowid: res.lastInsertRowid, t: r.t, k, p, qui: contact, pris: true });
      }
    }
  });
  return { newMessages: n };
}

// Thème de BigiUI pour ce personnage (profil attribué, sinon « Général »). Un profil ne garde que ce qui s'écarte du départ : sans thème, Givre.
// null : BigiUI absent ou fichier illisible.
const THEMES = new Set(["givre", "encre", "braise", "brume", "legende"]);
export function themeDuJeu(key) {
  // Plusieurs comptes : seul celui du personnage compte. Son dossier est WTF\Account\<compte>\<royaume>\<personnage>.
  const tous = savedVariablesDirs(), nom = String(key || "").toLowerCase();
  const sien = tous.filter((dir) => { try { const c = path.dirname(dir); return fs.readdirSync(c, { withFileTypes: true }).some((r) => r.isDirectory() && r.name !== "SavedVariables" && fs.readdirSync(path.join(c, r.name)).some((p) => p.toLowerCase() === nom || p.toLowerCase() === nom.split("-")[0])); } catch { return false; } });
  let f = null, date = 0;
  for (const dir of sien.length ? sien : tous) {
    const p = path.join(dir, "BIGILUA.lua"), t = fs.statSync(p, { throwIfNoEntry: false })?.mtimeMs || 0;
    if (t > date) { f = p; date = t; }
  }
  if (!f) return null;
  try {
    const sv = parseSavedVariables(fs.readFileSync(f, "utf8")).BIGILUA_DB, profils = sv?.profils || {};
    const t = (profils[sv?.attribue?.[key]] || profils["Général"])?.theme;
    return THEMES.has(t) ? t : "givre";
  } catch { return null; }
}

// ---------------------------------------------------------------- Tout
const HANDLERS = { "BigiTools.lua": ingestBigiTools, "Grimoire.lua": ingestBigiTools, "Auctionator.lua": ingestAuctionator, "WIM.lua": ingestWim, "BIGILUA.lua": ingestBigiUI };

export function ingestAll({ force = false, db = null, log = console.log } = {}) {
  if (!db) { const own = openPlayerDB(); try { return ingestAll({ force, db: own, log }); } finally { own.close(); } }
  const report = {}, dirs = savedVariablesDirs(), qui = () => JSON.stringify(connus(db)), avant = qui();
  // personnages d'abord, tous comptes confondus. Un nouveau venu, ou un serveur enfin connu : les messageries sont relues, des messages
  // en attente ou rangés chez un homonyme peuvent être les siens.
  for (const [name, fn] of Object.entries(HANDLERS)) {
    const relire = force || (/^(WIM|BIGILUA)\.lua$/.test(name) && qui() !== avant);
    for (const dir of dirs) {
      const file = path.join(dir, name);
      if (!fs.existsSync(file)) continue;
      const mark = fileChanged(db, file, relire);
      if (!mark) continue;
      // plusieurs comptes : la réussite de l'un ne cache pas l'échec d'un autre. lus : fichiers importés ; echecs : ceux dont les données ne sont pas à jour
      const t0 = Date.now(), r = (report[name] ||= { lus: 0 });
      try {
        Object.assign(r, fn(db, file, mark.premier), { ms: Date.now() - t0 });
        mark(); r.lus++;
      } catch (e) {
        r.error = String(e.message || e); (r.echecs ||= []).push({ file, error: r.error });
      }
      log?.(`[ingest] ${name}`, report[name]);
    }
  }
  return report;
}
