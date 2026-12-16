// Prix HV d'objets cités par des guides : nom FR/EN -> ID, médiane 7 j et 30 j, dernier prix, quantité dispo (HV du joueur).
// Usage : node tools/pricecheck.mjs "Black Lotus" "Arcane Crystal" ...
import { DatabaseSync } from "node:sqlite";
import { GAME_DB, PLAYER_DB } from "../src/paths.js";
const G = new DatabaseSync(GAME_DB, { readOnly: true });
const P = new DatabaseSync(PLAYER_DB, { readOnly: true });
const day = P.prepare("SELECT max(day) d FROM ah_price").get().d; // jours Auctionator (dernier scan = référence)
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const po = (c) => (c == null ? "—" : c >= 10000 ? `${(c / 10000).toFixed(c >= 1e5 ? 0 : 1)} po` : `${Math.round(c / 100)} pa`);
const ahs = P.prepare("SELECT ah, count(*) n FROM ah_latest GROUP BY ah ORDER BY n DESC").all();
const AH = ahs[0]?.ah;
console.log(`HV : ${AH} (${ahs.map((a) => a.ah + " " + a.n).join(", ")})`);
for (const q of process.argv.slice(2)) {
  let it = G.prepare("SELECT id, name, name_en FROM item WHERE name_en = ? COLLATE NOCASE OR name = ? COLLATE NOCASE").get(q, q);
  if (!it) it = G.prepare("SELECT id, name, name_en FROM item WHERE name_en LIKE ? OR name LIKE ? ORDER BY length(name_en) LIMIT 1").get(`%${q}%`, `%${q}%`);
  if (!it) { console.log(`✗ ${q} : objet introuvable`); continue; }
  const rows = P.prepare("SELECT day, low, available FROM ah_price WHERE item_id = ? AND ah = ? AND day >= ? ORDER BY day").all(it.id, AH, day - 30);
  const low = (n) => rows.filter((r) => r.day >= day - n && r.low > 0).map((r) => r.low);
  const last = rows[rows.length - 1];
  console.log(`${rows.length ? "✓" : "·"} ${q} -> ${it.name} [${it.name_en}] #${it.id} : ${rows.length ? `méd. 7 j ${po(med(low(7)))}, 30 j ${po(med(low(30)))}, dernier ${po(last.low)} (${last.available ?? "?"} en vente, il y a ${day - last.day} j), ${rows.length} relevés` : "jamais vu à l'HV"}`);
}
