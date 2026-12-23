// Chargé avant le moteur (--import) : GitHub simulé pour un seul addon, tout autre réseau refusé.
// FAUX_ZIP : archive rendue ; FAUX_DELAI : attente avant de la rendre (ms) ; COUPE_A : n-ième changement de dossier où le programme s'arrête net.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
globalThis.fetch = async (url) => {
  if (/api\.github\.com\/repos\/Questie\/QuestieDB\/releases/i.test(url)) { const r = { id: 2, tag_name: "v2", published_at: "2026-12-23T00:00:00Z", assets: [{ id: 2, name: "QuestieDB-v2-Forever.zip", browser_download_url: "https://faux.invalid/x.zip" }] }; return new Response(JSON.stringify(/latest$/.test(url) ? r : [r])); }
  if (/faux\.invalid/.test(url)) { await new Promise((r) => setTimeout(r, Number(process.env.FAUX_DELAI || 0))); return new Response(fs.readFileSync(process.env.FAUX_ZIP)); }
  throw new Error("réseau coupé pendant les essais");
};
if (process.env.COUPE_A) {
  let n = 0;
  const autreDisque = !!process.env.AUTRE_DISQUE, jeu = (p) => /AddOns|WoW-addons-backup/.test(String(p));
  const point = (p) => { if (jeu(p) && ++n === Number(process.env.COUPE_A)) process.exit(42); };
  for (const f of ["renameSync", "cpSync", "rmSync"]) {
    const vrai = fs[f];
    fs[f] = (a, ...b) => { const suivi = jeu(a) || jeu(b[0]); if (suivi) point(a); if (f === "renameSync" && autreDisque && /AddOns/.test(a) !== /AddOns/.test(b[0])) throw Object.assign(new Error("EXDEV"), { code: "EXDEV" }); const r = vrai(a, ...b); if (suivi) point(a); return r; };
  }
  process.on("exit", (c) => { if (c !== 42) fs.writeFileSync(process.env.COMPTE_POINTS, String(n)); });
}
syncBuiltinESMExports();
