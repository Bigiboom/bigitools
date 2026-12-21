// Infobulles Wowhead (base Forever, français), mises en cache dans bigitools.db.
import { dbs } from "./knowledge.js";
import { fetchT } from "./files.js";

const TTL = 7 * 86400 * 1000;
const KINDS = new Set(["item", "spell", "quest", "npc", "object", "achievement", "faction", "zone"]);

export const iconUrl = (icon, size = "large") => (icon ? `https://wow.zamimg.com/images/wow/icons/${size}/${icon}.jpg` : null);

export function tooltipToText(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(tr|div|p|table)>/gi, "\n").replace(/<!--[^>]*-->/g, "")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n").replace(/\n{2,}/g, "\n").trim();
}

export async function tooltip(kind, id, { refresh = false } = {}) {
  if (!KINDS.has(kind)) throw new Error("Type inconnu : " + kind);
  const { P } = dbs();
  const row = P.prepare("SELECT json, fetched FROM wh_cache WHERE kind = ? AND id = ?").get(kind, id);
  if (row && !refresh && Date.now() - row.fetched < TTL) return JSON.parse(row.json);
  let d;
  try {
    const res = await fetchT(`https://nether.wowhead.com/forever/tooltip/${kind}/${id}?locale=2`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) bigitools-local" },
    }, 8000);
    if (!res.ok) throw new Error(`Wowhead ${res.status} pour ${kind} ${id}`);
    d = await res.json();
  } catch (e) {
    if (row) return JSON.parse(row.json); // hors ligne : ancienne fiche
    throw e;
  }
  const out = { kind, id, name: d.name, quality: d.quality, icon: d.icon || null, iconUrl: iconUrl(d.icon),
    html: d.tooltip, text: tooltipToText(d.tooltip), url: `https://www.wowhead.com/forever/fr/${kind}=${id}` };
  P.prepare("INSERT OR REPLACE INTO wh_cache VALUES (?, ?, ?, ?)").run(kind, id, JSON.stringify(out), Date.now());
  return out;
}
