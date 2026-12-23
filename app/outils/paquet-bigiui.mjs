// Prépare BigiUI pour l'installeur : copie de la version validée (git) du dépôt BigiUI dans app\paquet-bigiui, embarquée par
// electron-builder dans payload\bigiui. Lancé par « npm run dist:win ». Dépôt : BIGITOOLS_BIGIUI, sinon le dossier voisin BIGILUA.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEPOT = path.resolve(process.env.BIGITOOLS_BIGIUI || path.join(APP, "..", "..", "BIGILUA"));
const DST = path.join(APP, "paquet-bigiui");
const git = (...a) => execFileSync("git", ["-C", DEPOT, ...a], { encoding: "utf8", maxBuffer: 1 << 28 }).trim();

// BIGITOOLS_BIGIUI_REF : version précise du dépôt (étiquette ou commit). Sans elle, la dernière validée, et rien ne doit rester en cours.
const REF = process.env.BIGITOOLS_BIGIUI_REF || "HEAD";
const modifs = REF === "HEAD" && git("status", "--porcelain", "--", "addon");
if (modifs) { console.error(`BigiUI : modifications non validées dans ${DEPOT} :\n${modifs}`); process.exit(1); }
fs.rmSync(DST, { recursive: true, force: true });
fs.mkdirSync(DST);
git("archive", "--format=tar", "-o", path.join(DST, "p.tar"), REF, "addon/BIGILUA", "LICENSE");
execFileSync(process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar", ["-xf", "p.tar"], { cwd: DST });
fs.rmSync(path.join(DST, "p.tar"));
fs.renameSync(path.join(DST, "addon", "BIGILUA"), path.join(DST, "BIGILUA"));
fs.rmdirSync(path.join(DST, "addon"));
fs.renameSync(path.join(DST, "LICENSE"), path.join(DST, "BIGILUA", "LICENSE"));

const toc = fs.readFileSync(path.join(DST, "BIGILUA", "BIGILUA.toc"), "utf8");
const manque = toc.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !fs.existsSync(path.join(DST, "BIGILUA", l)));
if (manque.length) { console.error("BigiUI incomplet :", manque.join(", ")); process.exit(1); }
fs.writeFileSync(path.join(DST, "source.json"), JSON.stringify({ depot: "https://github.com/Bigiboom/BigiUI", commit: git("rev-parse", `${REF}^{commit}`), version: /## Version:\s*(\S+)/.exec(toc)[1] }, null, 1));
console.log(`BigiUI ${/## Version:\s*(\S+)/.exec(toc)[1]} prêt : ${DST}`);
