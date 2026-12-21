// QuestieDB « baked » installée (addon QuestieDB, saveur Forever) : source plus récente et plus complète que le dépôt
// GitHub (contenu neuf de Forever, corrections intégrées). Toutes les données sont dans les métadonnées du .toc :
//   ## X-<Type>-IDS           liste des IDs (base64 → zlib → CBOR)
//   ## X-<Type>-<id>-S        champs simples (base64 → CBOR, clés = numéros de champ)
//   ## X-<Type>-<id>-<champ>  champs tableaux (base64 → CBOR)
//   ## X-l10n-frFR-<Type>     traductions en colonnes alignées sur la liste des IDs (base64 → zlib → CBOR)
//   valeur « ~N~ »            valeur découpée en N morceaux (clé-1 … clé-N)
// Format décrit dans QuestieDB\src\read\baked.lua et src\l10n\overlay.lua. Les textes sont des chaînes d'octets UTF-8.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { decodeCBOR } from "./cbor.js";

const TYPES = { Quest: "questMeta.lua", Npc: "npcMeta.lua", Item: "itemMeta.lua", Object: "objectMeta.lua" };
// colonnes des traductions (overlay.fields de QuestieDB)
const L10N = { Quest: ["name", "objectivesText"], Npc: ["name", "subName"], Item: ["name"], Object: ["name"] };

const text = (v) => {
  if (v instanceof Uint8Array) return Buffer.from(v).toString("utf8");
  if (Array.isArray(v)) return v.map(text);
  if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = text(x); return o; }
  return v;
};
const inflate = (buf) => { try { return zlib.inflateSync(buf); } catch { try { return zlib.inflateRawSync(buf); } catch { return zlib.gunzipSync(buf); } } };

export function bakedAvailable(addonDir) {
  return fs.existsSync(path.join(addonDir, "QuestieDB_Forever.toc"));
}

export function loadBaked(addonDir, log) {
  const toc = path.join(addonDir, "QuestieDB_Forever.toc");
  const meta = new Map();
  for (const line of fs.readFileSync(toc, "utf8").split(/\r?\n/)) {
    if (!line.startsWith("## X-")) continue;
    const i = line.indexOf(":");
    meta.set(line.slice(3, i).trim(), line.slice(i + 1).trim());
  }
  const stored = (key) => {
    const v = meta.get(key);
    if (v == null) return null;
    const m = /^~(\d+)~$/.exec(v);
    if (!m) return v;
    let out = "";
    for (let k = 1; k <= Number(m[1]); k++) out += meta.get(`${key}-${k}`) ?? "";
    return out;
  };
  const cbor = (s, z) => decodeCBOR(new Uint8Array(z ? inflate(Buffer.from(s, "base64")) : Buffer.from(s, "base64")));
  const out = { version: meta.get("X-BUILD-COMMIT") || null };
  for (const [type, metaFile] of Object.entries(TYPES)) {
    // numéros de champ -> noms et types (src\meta\<type>Meta.lua : « names = { [1]='name', … } »)
    const ms = fs.readFileSync(path.join(addonDir, "src", "meta", metaFile), "utf8");
    const block = (name) => (new RegExp(`\\n\\s*${name}\\s*=\\s*\\{([\\s\\S]*?)\\n\\s*\\},`).exec(ms) || [])[1] || "";
    const names = Object.fromEntries([...block("names").matchAll(/\[(\d+)\]\s*=\s*'(\w+)'/g)].map((m) => [Number(m[1]), m[2]]));
    const types = Object.fromEntries([...block("types").matchAll(/\[(\d+)\]\s*=\s*'(\w+)'/g)].map((m) => [Number(m[1]), m[2]]));
    const prefix = `X-${type}-`;
    const idsRaw = stored(`${prefix}IDS`);
    const ids = idsRaw ? cbor(idsRaw, true) : [];
    const rows = new Map();
    for (const id of ids) {
      const s = stored(`${prefix}${id}-S`);
      const row = s ? cbor(s) : {};
      const o = {};
      for (const [f, name] of Object.entries(names)) {
        let v = row[f];
        if (types[f] === "table") { const t = stored(`${prefix}${id}-${f}`); v = t ? cbor(t) : undefined; }
        if (v !== undefined && v !== null) o[name] = text(v);
      }
      rows.set(Number(id), o);
    }
    // traductions françaises
    const fr = new Map();
    const l = stored(`X-l10n-frFR-${type}`);
    if (l) {
      const cols = cbor(l, true);
      ids.forEach((id, i) => {
        // colonne dense = liste (index 0) ; colonne creuse = table Lua (clés à partir de 1)
        const vals = L10N[type].map((_, c) => { const col = cols[c]; return text((Array.isArray(col) ? col[i] : col?.[i + 1]) ?? null); });
        if (vals.some((v) => v != null)) fr.set(Number(id), vals);
      });
    }
    out[type] = { rows, fr };
    log?.(`[gamedata] QuestieDB installée : ${type} ${rows.size} (${fr.size} en français)`);
  }
  return out;
}
