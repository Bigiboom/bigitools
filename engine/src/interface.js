// Numéro d'interface des addons WoW Forever (## Interface dans les fiches .toc) : seul endroit du code où il est écrit.
import fs from "node:fs";
import path from "node:path";

const DEFAUT = 16001; // client 1.60.1
// un addon de n'importe quel client 1.60.x convient : 16001, 16002…
export const compatible = (toc) => /^##\s*Interface:.*\b160\d\d\b/m.test(toc);
// version complète du client Forever (« 1.60.1.71619 »), lue dans World of Warcraft\.build.info ; null si introuvable
export function versionClient(wowDir) {
  try {
    const info = fs.readFileSync(path.join(path.dirname(wowDir), ".build.info"), "utf8").split(/\r?\n/);
    const head = info[0].split("|").map((h) => h.split("!")[0]);
    const iv = head.indexOf("Version"), ip = head.indexOf("Product");
    return info.slice(1).map((l) => l.split("|")).find((c) => c[ip] === "wowf")?.[iv] || null;
  } catch { return null; }
}
// 1.60.2.x -> 16002
export function interfaceDe(wowDir) {
  const m = /^1\.60\.(\d{1,2})(?:\.|$)/.exec(versionClient(wowDir) || "");
  return m ? 16000 + Number(m[1]) : DEFAUT;
}
