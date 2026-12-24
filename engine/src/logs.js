// Journaux du jeu (Logs\WoWCombatLog-*.txt et Logs\WoWChatLog.txt). Forever ne les écrit qu'à la FERMETURE du jeu :
// tout ce qui sort d'ici est un bilan après coup (la bande de pixels et l'addon couvrent le temps réel).
//  - combat : une session par passage d'un perso (un même fichier en contient plusieurs : le jeu le garde d'un perso à l'autre) ; combats (dégâts faits et subis, soins, DPS), monstres tués, morts avec
//    les 10 dernières secondes, sorts utilisés ;
//  - chat : MP (reçus « X chuchote : », envoyés « À X : »), butin reçu ;
//  - sessions de jeu : qui était connecté quand (journal de combat, puis instantanés de l'addon), pour ranger chaque MP
//    sous le bon perso (WIM ne connaît que le prénom, identique sur tous les persos).
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { WOW_DIR } from "./paths.js";
import { dbs } from "./knowledge.js";
import { tx } from "./db.js";
import { itemPrice, marketOf } from "./prices.js";
import { XP_TO_LEVEL } from "./guides.js";
import { connus, memeContact, designe } from "./ingest.js";

const LOGS = path.join(WOW_DIR, "Logs");
const CHAT = path.join(LOGS, "WoWChatLog.txt");
const BNET_CODE = /^\|K[a-z]\d+\|k$/; // ami Battle.net dans le journal du jeu : code de session, pas un nom
const BNET_FRIEND = "Ami Battle.net";
const VIES = "vies", PASSAGES = "passages"; // marques dans log_file
// Nettoie les MP d'amis Battle.net déjà importés sous leur code : doublons d'un message de WIM retirés, le reste renommé.
function cleanBnetCodes() {
  const { P } = dbs();
  const code = "contact LIKE '|K%|k'";
  let n = P.prepare(`DELETE FROM whisper WHERE realm = 'journal' AND ${code} AND EXISTS (SELECT 1 FROM whisper w2 WHERE w2.realm != 'journal' AND w2.msg = whisper.msg AND w2.inbound = whisper.inbound AND abs(w2.t - whisper.t) <= 5)`).run().changes;
  n += P.prepare(`UPDATE OR IGNORE whisper SET contact = ?1, sender = CASE WHEN inbound = 1 THEN ?1 ELSE sender END WHERE ${code}`).run(BNET_FRIEND).changes;
  n += P.prepare(`DELETE FROM whisper WHERE ${code}`).run().changes; // déjà présent sous « Ami Battle.net »
  return Number(n);
}
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// « Prénom-Nom-JcJ-EU » -> « Prénom-Nom » (clé des persos : prénom-nom, sans royaume ni région)
export const charKeyOf = (unitName) => String(unitName || "").split("-").slice(0, -2).join("-") || null;

function splitCSV(s) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
const timeOf = (stamp) => { // « 12/16/2026 02:22:26.9071 »
  const m = /^(\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+)\.(\d+)/.exec(stamp);
  return m ? new Date(+m[3], +m[1] - 1, +m[2], +m[4], +m[5], +m[6], Number(m[7].slice(0, 3))).getTime() : null;
};
const MINE = 0x1, PLAYER = 0x400, PET = 0x1000, GUARDIAN = 0x2000;
const isMine = (flags) => (flags & MINE) && (flags & PLAYER);
const isMyPet = (flags) => (flags & MINE) && (flags & (PET | GUARDIAN));
const ADV = 19; // bloc « avancé » : GUID, propriétaire, vie, vie max, PA, PS, armure, absorption, …, x, y, carte, orientation, niveau

// ---------------------------------------------------------------- journal de combat : un fichier -> sessions par perso
async function parseCombatFile(file) {
  const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: "utf8" }), crlfDelay: Infinity });
  const S = []; // une entrée par passage : A, B puis A donne trois sessions
  let current = null, zone = null, vie = null; // zone : la dernière lue, donnée à la session qui agit ensuite ; vie : celle du joueur après un coup de mêlée
  const get = (key, t) => {
    let s = current?.char === key ? current : null;
    if (!s) S.push((s = { char: key, start: t, end: t, fights: [], spells: {}, kills: {}, deaths: [], dmgDone: 0, dmgTaken: 0, healDone: 0, recent: [], hit: new Set(), zone: null }));
    return s;
  };
  const fightOf = (s, t) => {
    let f = s.fights[s.fights.length - 1];
    if (!f || t - f.end > 5000) { f = { start: t, end: t, dmgDone: 0, dmgTaken: 0, healDone: 0, kills: 0, died: false, targets: {} }; s.fights.push(f); }
    f.end = t;
    return f;
  };
  for await (const line of rl) {
    const sp = line.indexOf("  ");
    if (sp < 0) continue;
    const t = timeOf(line.slice(0, sp));
    if (!t) continue;
    const f = splitCSV(line.slice(sp + 2));
    const ev = f[0];
    if (ev === "ZONE_CHANGE") { zone = f[2]; continue; }
    if (f.length < 9) continue;
    const srcFlags = parseInt(f[3], 16) || 0, dstFlags = parseInt(f[7], 16) || 0;
    const srcMine = isMine(srcFlags), dstMine = isMine(dstFlags), srcPet = isMyPet(srcFlags);
    if (srcMine) current = get(charKeyOf(f[2]), t);
    else if (dstMine) current = get(charKeyOf(f[6]), t);
    const s = current;
    if (!s || !(srcMine || dstMine || srcPet || ev === "UNIT_DIED")) continue;
    s.end = t;
    if (zone && (srcMine || dstMine)) s.zone = zone;
    const pre = ev.startsWith("SWING") ? 0 : ev.startsWith("ENVIRONMENTAL") ? 0 : 3;
    const spell = pre === 3 ? f[10] : ev.startsWith("SWING") ? "Mêlée" : null;
    const adv = f[9 + pre] && (f[9 + pre].includes("-") || /^0{16}$/.test(f[9 + pre])) ? ADV : 0;
    let base = 9 + pre + adv;
    // le bloc « position et vie » est celui de l'attaquant ou de la cible : la vie ne vaut que s'il porte l'identifiant du joueur.
    // Coup de mêlée : SWING_DAMAGE porte celui de l'attaquant, SWING_DAMAGE_LANDED (même instant) celui de la cible.
    const hp = adv && dstMine && f[9 + pre] === f[5] ? Number(f[9 + pre + 2]) || null : null;
    if (ev === "SWING_DAMAGE_LANDED" && hp) {
      const coup = s.recent.findLast((x) => x.src === f[1] && x.spell === "Mêlée" && t - x.t < 50);
      if (coup && !coup.hp) coup.hp = hp; else vie = { src: f[1], t, hp };
    }
    if (ev.startsWith("ENVIRONMENTAL")) base += 1; // type (« Falling »…) avant le montant
    if (/_DAMAGE$/.test(ev) && !ev.endsWith("_LANDED")) {
      const amount = Number(f[base]) || 0;
      if (srcMine || srcPet) {
        const fi = fightOf(s, t);
        fi.dmgDone += amount; s.dmgDone += amount;
        fi.targets[f[6]] = (fi.targets[f[6]] || 0) + amount;
        s.hit.add(f[5]);
        const k = srcPet && !srcMine ? `${spell} (familier)` : spell || "?";
        const e = (s.spells[k] ||= { casts: 0, dmg: 0, heal: 0, hits: 0, crits: 0 });
        e.dmg += amount; e.hits++; if (f[base + 7] === "1") e.crits++;
      }
      if (dstMine) {
        const fi = fightOf(s, t);
        fi.dmgTaken += amount; s.dmgTaken += amount;
        s.recent.push({ t, from: f[2] === "nil" ? (ev.startsWith("ENVIRONMENTAL") ? `chute ou environnement (${f[9 + ADV] || "?"})` : "?") : f[2], spell: spell || "", amount, src: f[1], hp: hp ?? (ev === "SWING_DAMAGE" && vie?.src === f[1] && t - vie.t < 50 ? vie.hp : null) });
        vie = null;
        if (s.recent.length > 40) s.recent.shift();
      }
    } else if (/_HEAL$/.test(ev)) {
      const amount = Number(f[base]) || 0, over = Number(f[base + 2]) || 0;
      if (srcMine) { const fi = fightOf(s, t); fi.healDone += amount - over; s.healDone += amount - over; const e = (s.spells[spell || "?"] ||= { casts: 0, dmg: 0, heal: 0, hits: 0, crits: 0 }); e.heal += amount - over; }
    } else if (ev === "SPELL_CAST_SUCCESS" && srcMine) {
      const e = (s.spells[spell || "?"] ||= { casts: 0, dmg: 0, heal: 0, hits: 0, crits: 0 });
      e.casts++;
    } else if (ev === "UNIT_DIED") {
      if (dstMine) {
        const fi = fightOf(s, t); fi.died = true;
        s.deaths.push({ t, zone: s.zone, recap: s.recent.filter((x) => t - x.t <= 10000).map(({ src, ...x }) => ({ ...x, ago: Math.round((t - x.t) / 100) / 10 })) });
      } else if (s.hit.has(f[5])) {
        s.kills[f[6]] = (s.kills[f[6]] || 0) + 1;
        const fi = s.fights[s.fights.length - 1]; if (fi && t - fi.end < 6000) fi.kills++;
        s.hit.delete(f[5]);
      }
    }
  }
  const out = [];
  for (const s of S) {
    const combatMs = s.fights.reduce((a, f) => a + Math.max(1000, f.end - f.start), 0);
    out.push({ char: s.char, start: s.start, end: s.end, zone: s.zone, combatMs, dmgDone: s.dmgDone, dmgTaken: s.dmgTaken, healDone: s.healDone,
      dps: combatMs ? Math.round(s.dmgDone / (combatMs / 1000)) : 0, fights: s.fights.length,
      bigFights: s.fights.filter((f) => f.dmgDone + f.dmgTaken > 0).sort((a, b) => b.dmgDone - a.dmgDone).slice(0, 15)
        .map((f) => ({ start: f.start, sec: Math.round((f.end - f.start) / 1000), dmgDone: f.dmgDone, dmgTaken: f.dmgTaken, healDone: f.healDone, kills: f.kills, died: f.died,
          dps: Math.round(f.dmgDone / Math.max(1, (f.end - f.start) / 1000)), targets: Object.entries(f.targets).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, d]) => ({ name: n, dmg: d })) })),
      spells: Object.entries(s.spells).map(([name, e]) => ({ name, ...e })).sort((a, b) => b.dmg + b.heal - (a.dmg + a.heal) || b.casts - a.casts).slice(0, 25),
      kills: Object.entries(s.kills).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n),
      deaths: s.deaths });
  }
  return out;
}

// ---------------------------------------------------------------- journal de chat : MP et butin
// Le client français met une espace insécable (U+00A0) avant « : » ; \s la couvre.
const CHAT_RE = /^(\d+)\/(\d+) (\d+):(\d+):(\d+)\.(\d+)\s+(.*)$/;
export function parseChat(text, fileTime) { // les lignes n'ont pas d'année : celle du fichier, ou l'année d'avant si la date le dépasse
  const year = new Date(fileTime).getFullYear();
  const out = { whispers: [], loot: [] };
  for (const line of text.split(/\r?\n/)) {
    const m = CHAT_RE.exec(line);
    if (!m) continue;
    const at = (y) => new Date(y, +m[1] - 1, +m[2], +m[3], +m[4], +m[5], Number(m[6].slice(0, 3))).getTime();
    const t = at(year) > fileTime + 86400e3 ? at(year - 1) : at(year);
    const msg = m[7];
    let w;
    if ((w = /^(?:\[[^\]]*\]\s*)?([^:\[\]]+?) (?:chuchote|whispers|flüstert)\s*:\s(.*)$/.exec(msg))) out.whispers.push({ t, contact: w[1].trim(), inbound: 1, msg: w[2] });
    else if ((w = /^(?:À|To|Zu) ([^:]+?)\s*:\s(.*)$/.exec(msg))) out.whispers.push({ t, contact: w[1].trim(), inbound: 0, msg: w[2] });
    else if ((w = /^(?:Vous recevez (?:le butin|l'objet|l’objet)|You receive (?:loot|item)|Ihr (?:bekommt Beute|erhaltet Beute|erhaltet einen Gegenstand))\s*:\s(.+?)(?:\s?x(\d+))?\.?$/.exec(msg))) out.loot.push({ t, name: w[1].replace(/[\[\]]/g, "").trim(), count: Number(w[2]) || 1 });
  }
  return out;
}

// ---------------------------------------------------------------- import
export async function ingestLogs({ log } = {}) {
  // sans journaux du jeu, les messages venus de WIM restent à rattacher
  if (!fs.existsSync(LOGS)) { cleanBnetCodes(); return { files: 0, attributed: attributeAll() }; }
  const { P, G } = dbs();
  const seen = P.prepare("SELECT mtime, size, offset FROM log_file WHERE file = ?");
  const setSeen = P.prepare("INSERT OR REPLACE INTO log_file VALUES (?, ?, ?, ?)");
  let files = 0, sessions = 0, whispers = 0, loot = 0;
  // une fois : journaux relus et rattachements d'après l'heure refaits (avant la 1.0.7, un perso rejoué dans la même soirée couvrait aussi les autres)
  if (!seen.get(PASSAGES)) {
    tx(P, () => {
      P.prepare("DELETE FROM log_file WHERE file LIKE 'WoWCombatLog%'").run();
      P.prepare("UPDATE loot SET char_key = NULL").run();
      const persos = connus(P), libre = P.prepare("UPDATE whisper SET char_key = NULL WHERE rowid = ?");
      for (const r of P.prepare("SELECT rowid, realm, character FROM whisper WHERE char_key IS NOT NULL").all()) {
        // seulement ce qui a été deviné : ligne du journal, ou prénom de WIM (sans royaume) porté par plusieurs persos. BigiUI donne le perso exact.
        const d = r.character && !r.realm ? designe(persos, r.realm, r.character) : null;
        if (!r.character || (d && !d.seul && d.l?.length)) libre.run(r.rowid);
      }
      setSeen.run(PASSAGES, 0, 0, 0);
    });
  }
  // une fois : journaux de combat encore présents relus, pour la vie du joueur au moment des coups (avant la 1.0.8, celle du monstre)
  if (!seen.get(VIES)) { P.prepare("DELETE FROM log_file WHERE file LIKE 'WoWCombatLog%'").run(); setSeen.run(VIES, 0, 0, 0); }
  // combat : un fichier entier, relu seulement s'il a changé
  for (const name of fs.readdirSync(LOGS).filter((n) => /^WoWCombatLog.*\.txt$/i.test(n))) {
    const file = path.join(LOGS, name);
    const st = fs.statSync(file);
    const prev = seen.get(name);
    if (!st.size || (prev && prev.mtime === Math.round(st.mtimeMs) && prev.size === st.size)) continue;
    let res;
    try { res = await parseCombatFile(file); } catch (e) { log?.(`[journaux] ${name} illisible : ${e.message}`); continue; }
    tx(P, () => {
      P.prepare("DELETE FROM play_session WHERE file = ?").run(name);
      for (const s of res) {
        if (!s.char) continue;
        P.prepare("INSERT OR REPLACE INTO play_session VALUES (?, ?, ?, ?, ?, ?)").run(s.char, Math.floor(s.start / 1000), Math.floor(s.end / 1000), "combat", name, JSON.stringify(s));
        sessions++;
      }
      setSeen.run(name, Math.round(st.mtimeMs), st.size, st.size);
    });
    files++;
  }
  // chat : seulement la fin nouvelle du fichier
  if (fs.existsSync(CHAT)) {
    const st = fs.statSync(CHAT);
    const prev = seen.get("WoWChatLog.txt");
    let offset = prev && st.size >= prev.offset ? prev.offset : 0;
    if (st.size > offset) {
      const fd = fs.openSync(CHAT, "r");
      const buf = Buffer.alloc(st.size - offset);
      fs.readSync(fd, buf, 0, buf.length, offset); fs.closeSync(fd);
      const cutB = buf.lastIndexOf(0x0a) + 1; // on ne garde que les lignes complètes (coupé en octets, pas en caractères)
      const text = buf.subarray(0, cutB).toString("utf8"), cut = text.length;
      const parsed = parseChat(text.slice(0, cut), st.mtimeMs);
      const wim = P.prepare("SELECT rowid, contact FROM whisper WHERE realm != 'journal' AND inbound = ?1 AND msg = ?2 AND abs(t - ?3) <= 3 ORDER BY abs(t - ?3)"), pris = new Set();
      const insW = P.prepare("INSERT OR IGNORE INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)");
      const insL = P.prepare("INSERT OR IGNORE INTO loot (char_key, t, item_id, name, count, rang) VALUES (?, ?, ?, ?, ?, ?)");
      const parNom = G.prepare("SELECT id FROM item WHERE name = ? ORDER BY ilvl DESC LIMIT 1"), parNomEn = G.prepare("SELECT id FROM item WHERE name_en = ? ORDER BY ilvl DESC LIMIT 1"); // client anglais
      // Amis Battle.net : le journal du jeu n'écrit pas leur nom mais un code de session (« |Ks61|k »), qui change à chaque connexion.
      // Le même message est en général aussi dans WIM, sous le vrai pseudo (« Cere#2449 ») : on s'en sert pour nommer le code.
      const sameMsg = P.prepare("SELECT contact FROM whisper WHERE realm != 'journal' AND inbound = ? AND msg = ? AND abs(t - ?) <= 5 ORDER BY contact LIKE '%#%' DESC LIMIT 1");
      const alias = new Map(); // code -> pseudo, valable pour ce morceau de journal seulement
      tx(P, () => {
        for (const w of parsed.whispers) {
          const t = Math.floor(w.t / 1000);
          if (BNET_CODE.test(w.contact)) {
            const known = sameMsg.get(w.inbound, w.msg, t)?.contact;
            if (known) { alias.set(w.contact, known); continue; } // déjà enregistré par WIM
            const name = alias.get(w.contact) || BNET_FRIEND;
            whispers += Number(insW.run("journal", "", name, t, w.inbound, w.inbound ? name : "moi", w.msg).changes);
            continue;
          }
          // déjà connu par WIM ou BigiUI (même sens, même contact), un pour un : on ne double pas
          const deja = wim.all(w.inbound, w.msg, t).find((r) => !pris.has(r.rowid) && memeContact(r.contact, w.contact));
          if (deja) { pris.add(deja.rowid); continue; }
          whispers += Number(insW.run("journal", "", w.contact, t, w.inbound, w.inbound ? w.contact : "moi", w.msg).changes);
        }
        const rangs = new Map(); // même objet plusieurs fois dans la même seconde (plusieurs cadavres d'un coup) : chacun compte
        for (const l of parsed.loot) {
          const t = Math.floor(l.t / 1000), k = `${t}|${l.name}|${l.count}`, rang = rangs.get(k) || 0; rangs.set(k, rang + 1);
          loot += Number(insL.run(null, t, (parNom.get(l.name) || parNomEn.get(l.name))?.id ?? null, l.name, l.count, rang).changes);
        }
        setSeen.run("WoWChatLog.txt", Math.round(st.mtimeMs), st.size, offset + cutB);
      });
    }
  }
  cleanBnetCodes();
  const attributed = attributeAll();
  if (files || whispers || loot) log?.(`[journaux] ${files} journal(aux) de combat, ${sessions} session(s), ${whispers} MP, ${loot} butin(s), ${attributed} attribution(s)`);
  return { files, sessions, whispers, loot, attributed };
}

// ---------------------------------------------------------------- qui jouait quand
// 1. sessions du journal de combat (certaines) ; 2. activité enregistrée par l'addon (instantanés, événements), à 20 min près
function charAt(t) {
  const { P } = dbs();
  const s = P.prepare("SELECT char_key FROM play_session WHERE ?1 BETWEEN start - 120 AND end + 120 ORDER BY MAX(start - ?1, ?1 - end, 0), end - start LIMIT 1").get(t);
  if (s) return s.char_key;
  const near = P.prepare(`SELECT char_key, MIN(ABS(t - ?)) d FROM (SELECT char_key, t FROM section_history UNION ALL SELECT char_key, t FROM char_event)
    WHERE t BETWEEN ? AND ? GROUP BY char_key ORDER BY d LIMIT 1`).get(t, t - 1200, t + 1200);
  return near?.char_key || null;
}
export function attributeAll() {
  const { P } = dbs();
  let n = 0;
  const rows = P.prepare("SELECT rowid, t, realm, character FROM whisper WHERE char_key IS NULL").all(), persos = connus(P);
  const upW = P.prepare("UPDATE whisper SET char_key = ? WHERE rowid = ?");
  const loots = P.prepare("SELECT rowid, t FROM loot WHERE char_key IS NULL").all();
  const upL = P.prepare("UPDATE loot SET char_key = ? WHERE rowid = ?");
  tx(P, () => {
    for (const r of rows) { // nom noté par WIM ou BigiUI : jamais rangé chez un autre
      const { seul, l } = r.character ? designe(persos, r.realm, r.character) : { seul: null, l: null }, k = seul || (l?.length === 0 ? null : charAt(r.t));
      if (k && (!l || l.includes(k))) { upW.run(k, r.rowid); n++; }
    }
    for (const r of loots) { const k = charAt(r.t); if (k) { upL.run(k, r.rowid); n++; } }
  });
  return n;
}

// ---------------------------------------------------------------- bilans de session d'un perso
export function sessions(charKey, opts = {}) {
  const list = sessionsRaw(charKey, opts);
  // constats : seulement ce que les chiffres montrent (pas de cause devinée)
  list.forEach((x, i) => {
    const prev = list[i + 1];
    const ins = [];
    if (x.deaths.length) {
      const by = {};
      for (const dd of x.deaths) { const top = [...dd.recap].sort((p, q) => q.amount - p.amount)[0]; if (top) { const k = `${top.from}${top.spell ? ` (${top.spell})` : ""}`; by[k] = (by[k] || 0) + 1; } }
      const worst = Object.entries(by).sort((p, q) => q[1] - p[1])[0];
      if (worst) ins.push({ kind: "mort", text: `${x.deaths.length} mort${x.deaths.length > 1 ? "s" : ""} : le plus gros coup venait de ${worst[0]}${worst[1] > 1 ? ` (${worst[1]} fois)` : ""}` });
    }
    const dmgSpells = x.spells.filter((p) => p.dmg > 0);
    const totalDmg = dmgSpells.reduce((t, p) => t + p.dmg, 0);
    if (totalDmg > 0 && dmgSpells[0]) {
      const share = Math.round((dmgSpells[0].dmg / totalDmg) * 100);
      if (share >= 60) ins.push({ kind: "sorts", text: `${share} % des dégâts viennent de ${dmgSpells[0].name}` });
      const crit = dmgSpells[0].hits ? Math.round((dmgSpells[0].crits / dmgSpells[0].hits) * 100) : null;
      if (crit != null && dmgSpells[0].hits >= 20) ins.push({ kind: "sorts", text: `${dmgSpells[0].name} : ${crit} % de critiques sur ${dmgSpells[0].hits} coups` });
    }
    if (prev && prev.combat.dps && x.combat.dps && x.combat.minutes >= 2 && prev.combat.minutes >= 2) {
      const d = Math.round(((x.combat.dps - prev.combat.dps) / prev.combat.dps) * 100);
      if (Math.abs(d) >= 10) ins.push({ kind: "progrès", text: `DPS ${d > 0 ? "+" : ""}${d} % par rapport à la session précédente` });
    }
    if (prev && prev.perHour.loot && x.perHour.loot && x.minutes >= 15 && prev.minutes >= 15) {
      const d = Math.round(((x.perHour.loot - prev.perHour.loot) / prev.perHour.loot) * 100);
      if (Math.abs(d) >= 20) ins.push({ kind: "or", text: `butin à l'heure ${d > 0 ? "+" : ""}${d} % par rapport à la session précédente (${x.zone || "?"} contre ${prev.zone || "?"})` });
    }
    x.insights = ins;
  });
  return list;
}
// XP gagnée d'un relevé à l'autre, niveaux franchis compris
export function xpGagnee(releves) {
  let n = 0, a = null;
  for (const b of releves) {
    if (!(b?.max > 0)) continue; // niveau maximum ou relevé vide
    if (a) {
      if (b.max === a.max) n += Math.max(0, b.cur - a.cur);
      else if (b.max > a.max) {
        n += a.max - a.cur + b.cur;
        const i = XP_TO_LEVEL.indexOf(a.max), j = XP_TO_LEVEL.indexOf(b.max);
        if (i > 0) for (let k = i + 1; k < j; k++) n += XP_TO_LEVEL[k];
      }
    }
    a = b;
  }
  return n;
}
function sessionsRaw(charKey, { limit = 30 } = {}) {
  const { P } = dbs();
  const rows = P.prepare("SELECT start, end, file, data FROM play_session WHERE char_key = ? AND source = 'combat' ORDER BY start DESC LIMIT ?").all(charKey, limit);
  const marche = marketOf(jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data));
  return rows.map((r) => {
    const d = jparse(r.data) || {};
    const loot = P.prepare("SELECT item_id, name, SUM(count) n FROM loot WHERE char_key = ? AND t BETWEEN ? AND ? GROUP BY name ORDER BY n DESC").all(charKey, r.start - 60, r.end + 60)
      .map((l) => { const p = l.item_id ? itemPrice(l.item_id, { market: marche }) : null;
        const unit = p ? (p.bound ? p.vendorSell : Math.max(p.vendorSell, p.ah ? Math.round(p.ah.value * 0.95) : 0)) : 0;
        return { id: l.item_id, name: l.name, count: l.n, value: unit * l.n }; });
    // XP et or : premiers et derniers instantanés de l'addon dans la session
    const snap = (section) => P.prepare("SELECT t, data FROM section_history WHERE char_key = ? AND section = ? AND t BETWEEN ? AND ? ORDER BY t").all(charKey, section, r.start - 300, r.end + 300);
    const xs = snap("xp"), ms = snap("money");
    const xpGain = xs.length > 1 ? xpGagnee(xs.map((x) => jparse(x.data))) : null;
    const moneyGain = ms.length > 1 ? (Number(jparse(ms[ms.length - 1].data)) || 0) - (Number(jparse(ms[0].data)) || 0) : null;
    const events = P.prepare("SELECT kind, data FROM char_event WHERE char_key = ? AND t BETWEEN ? AND ?").all(charKey, r.start - 60, r.end + 60).map((e) => ({ kind: e.kind, ...jparse(e.data) }));
    const hours = Math.max(1 / 60, (r.end - r.start) / 3600);
    const lootValue = loot.reduce((s, l) => s + l.value, 0);
    return { start: new Date(r.start * 1000).toISOString(), end: new Date(r.end * 1000).toISOString(), minutes: Math.round((r.end - r.start) / 60), file: r.file, zone: d.zone,
      combat: { minutes: Math.round(d.combatMs / 60000), dps: d.dps, dmgDone: d.dmgDone, dmgTaken: d.dmgTaken, healDone: d.healDone, fights: d.fights },
      kills: d.kills || [], killsTotal: (d.kills || []).reduce((s, k) => s + k.n, 0), deaths: d.deaths || [], spells: d.spells || [], bigFights: d.bigFights || [],
      loot, lootValue, perHour: { loot: Math.round(lootValue / hours), xp: xpGain != null ? Math.round(xpGain / hours) : null, kills: Math.round(((d.kills || []).reduce((s, k) => s + k.n, 0)) / hours) },
      xpGain, moneyGain, quests: events.filter((e) => /^quest_?turn/i.test(e.kind)).length, levelUps: events.filter((e) => /level/i.test(e.kind)).length };
  });
}
