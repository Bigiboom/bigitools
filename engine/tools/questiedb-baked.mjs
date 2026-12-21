// Lecture de la QuestieDB « baked » installée (addon QuestieDB, saveur Forever) : toutes les données sont dans les
// métadonnées du .toc (« ## X-Npc-<id>-S: <base64 CBOR> »). Format décrit dans QuestieDB\src\read\baked.lua.
import fs from "node:fs";
import zlib from "node:zlib";
import { decodeCBOR as cborDecode } from "../src/cbor.js";

export function openBaked(tocPath) {
  const meta = new Map();
  for (const line of fs.readFileSync(tocPath, "utf8").split(/\r?\n/)) {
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
  const b64 = (s) => Buffer.from(s, "base64");
  const inflate = (buf) => { try { return zlib.inflateSync(buf); } catch { try { return zlib.inflateRawSync(buf); } catch { return zlib.gunzipSync(buf); } } };
  const cbor = (buf) => cborDecode(new Uint8Array(buf));
  return {
    meta,
    ids(prefix) { const s = stored(`X-${prefix}IDS`); return s ? cbor(inflate(b64(s))) : []; },
    row(prefix, id) { const s = stored(`X-${prefix}${id}-S`); return s ? cbor(b64(s)) : null; },
    field(prefix, id, f) { const s = stored(`X-${prefix}${id}-${f}`); return s ? cbor(b64(s)) : null; },
    stored,
    cbor, b64, inflate,
  };
}
