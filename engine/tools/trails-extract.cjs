// Lit les fichiers de textures du terrain (tex0) d'un continent dans le jeu installé (moteur de wow.export, fenêtre cachée), pour
// trails-build.mjs. Environ 45 s et 0,5 à 0,8 Go par continent, à supprimer ensuite.
// Usage (dossier app) : SP=<dossier temporaire> CONT=0 WOW="<dossier World of Warcraft>" npx electron ../engine/tools/trails-extract.cjs
// SP/wex<continent> : copie des données wow.export de l'app (évite de tout reconstruire), SP/adt<continent> : résultat.
const { app, BrowserWindow } = require("electron"), fs = require("fs"), path = require("path"), url = require("url");
const ROOT = path.resolve(__dirname, "..", ".."), SP = process.env.SP, C = Number(process.env.CONT);
fs.mkdirSync(`${SP}/adt${C}`, { recursive: true });
app.setPath("userData", `${SP}/ud${C}`);
const ch = (b, o = 0, e = b.length) => { const r = []; while (o + 8 <= e) { const n = b.readUInt32LE(o + 4); r.push({ id: b.toString("ascii", o, o + 4), o: o + 8, n }); o += 8 + n; } return r; };
const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((s) => s.replace(/,$/, "").replace(/^"|"$/g, ""));
app.whenReady().then(async () => { const t0 = Date.now(); const keep = new BrowserWindow({ show: false });
  try {
    const T = await import(url.pathToFileURL(ROOT + "/engine/terrain.mjs").href), W = ROOT + "/vendor/wow.export";
    T.useGameFiles({ BrowserWindow, src: `${url.pathToFileURL(W + "/src/index.html").href}?data=${encodeURIComponent(`${SP}/wex${C}`)}`, shim: path.join(W, "bigitools-shim.js"), installPath: process.env.WOW, product: "wowf" });
    const L = fs.readFileSync(ROOT + "/data/raw/wago/Map.csv", "utf8").split(/\r?\n/), h = cells(L[0]), id = Number(cells(L.find((l) => l.startsWith(C + ",")))[h.indexOf("WdtFileDataID")]);
    const [w] = await T.gameFiles([id]); const wc = ch(w), maid = wc.find((c) => c.id === "DIAM"); fs.writeFileSync(`${SP}/adt${C}/wdt.bin`, w);
    const todo = []; for (let i = 0; i < 4096; i++) { const t = w.readUInt32LE(maid.o + i * 32 + 12); if (t && !fs.existsSync(`${SP}/adt${C}/${i % 64}_${i >> 6}.tex`)) todo.push([t, `${i % 64}_${i >> 6}`]); }
    console.log("continent", C, todo.length, "blocs", Date.now() - t0, "ms"); let ko = 0;
    for (let k = 0; k < todo.length; k += 300) { const part = todo.slice(k, k + 300); const r = await T.gameFiles(part.map((x) => x[0])); r.forEach((b, q) => (b ? fs.writeFileSync(`${SP}/adt${C}/${part[q][1]}.tex`, b) : ko++)); console.log(C, k + part.length, (Date.now() - t0) / 1000 | 0, "s"); }
    console.log("fini", C, "manquants", ko);
  } catch (e) { console.log("ERREUR", e.stack); }
  app.exit(0);
});
