// Noms français des lieux et sous-zones (quartiers, auberges, grottes), d'après les tables du client (AreaTable, WMOAreaTable).
// Sortie : engine/data/guides/sous-zones-fr.json { nom anglais: nom français }. Usage : node engine/tools/sous-zones-build.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readCSV } from "../src/gamedata.js";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-zones-"));
const table = async (t, locale) => {
  const r = await fetch(`https://wago.tools/db2/${t}/csv?product=wowf&locale=${locale}`, { headers: { "User-Agent": "bigitools-local/0.1" } });
  if (!r.ok) throw new Error(`${r.status} ${t}`);
  const f = path.join(tmp, `${t}.${locale}.csv`);
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  return readCSV(f);
};
const out = {};
for (const t of ["AreaTable", "WMOAreaTable"]) {
  const fr = new Map((await table(t, "frFR")).map((r) => [r.ID, r.AreaName_lang]));
  for (const r of await table(t, "enUS")) {
    const en = r.AreaName_lang, f = fr.get(r.ID)?.replace(/’/g, "'").replace(/\u00a0/g, " ").replace(` (${en})`, "").trim();
    if (en && f && en !== f && !out[en]) out[en] = f;
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(new URL("../data/guides/sous-zones-fr.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(out).sort((a, b) => (a[0] < b[0] ? -1 : 1))), null, 0).replace(/","/g, '",\n"') + "\n");
console.log(`${Object.keys(out).length} noms`);
