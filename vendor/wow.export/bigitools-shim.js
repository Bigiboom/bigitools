// BigiTools : cale NW.js -> Electron pour faire tourner wow.export dans le <webview> de l'onglet Personnage.
// wow.export (MIT, https://github.com/Kruithne/wow.export) est écrit pour NW.js : on fournit l'objet global `nw`
// dont il a besoin. Le dossier de données (cache CASC, listfile, réglages) arrive dans l'adresse : ?data=<dossier>.
const path = require("node:path");
const fs = require("node:fs");

const ROOT = __dirname;
const params = new URLSearchParams(location.search);
const DATA = params.get("data") || path.join(ROOT, "data");
fs.mkdirSync(DATA, { recursive: true });

window.WEX_ROOT = ROOT; // lu par src/js/constants.js (correctif BigiTools)
process.env.BUILD_RELEASE = "true"; // pas d'outils de développement ni de rechargement F5

const noop = () => {};
const winProxy = new Proxy({}, { get: () => noop });
window.nw = {
  __dirname: path.join(ROOT, "src"),
  App: {
    dataPath: DATA,
    argv: ["--disable-auto-update"], // jamais de mise à jour automatique : BigiTools fige la version
    manifest: { version: require(path.join(ROOT, "package.json")).version, flavour: "win-x64", guid: "bigitools" },
    quit: noop, clearCache: noop,
  },
  Window: { get: () => winProxy },
  Shell: { openItem: noop, openExternal: noop, showItemInFolder: noop },
  Clipboard: { get: () => ({ set: noop, get: () => "" }) },
  Menu: function () { return { append: noop, createMacBuiltin: noop }; },
  MenuItem: function () {},
};
window.chrome = window.chrome || {};

// Sécurité : la collecte de cache de wow.export (envoi de données à son serveur) reste coupée, même si
// un ancien fichier de réglages l'activait.
const cfg = path.join(DATA, "config.json");
try {
  const c = fs.existsSync(cfg) ? JSON.parse(fs.readFileSync(cfg, "utf8")) : {};
  if (c.allowCacheCollection !== false) { c.allowCacheCollection = false; fs.writeFileSync(cfg, JSON.stringify(c, null, "\t")); }
} catch { /* réglages illisibles : wow.export repartira des valeurs par défaut (collecte coupée par le correctif) */ }
