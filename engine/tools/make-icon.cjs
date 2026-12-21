// Icône de l'app (originale, pas d'image de Blizzard) : app/build/icon.svg rendue par Electron, puis .png 256 et .ico multi-tailles.
// Lancer avec : npx electron engine/tools/make-icon.cjs (depuis le dossier app)
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs"), path = require("node:path");
const OUT = path.resolve(__dirname, "..", "..", "app", "build");
app.whenReady().then(async () => {
  const svg = fs.readFileSync(path.join(OUT, "icon.svg"), "utf8");
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const pngs = [];
  const win = new BrowserWindow({ show: false, width: 256, height: 256, transparent: true, backgroundColor: "#00000000", frame: false, webPreferences: { offscreen: true } });
  for (const s of sizes) {
    await win.loadURL("data:text/html," + encodeURIComponent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" width="${s}" height="${s}"></body></html>`));
    await new Promise((r) => setTimeout(r, 150));
    const img = await win.webContents.capturePage({ x: 0, y: 0, width: s, height: s });
    pngs.push(img.resize({ width: s, height: s, quality: "best" }).toPNG());
  }
  fs.writeFileSync(path.join(OUT, "icon.png"), pngs[pngs.length - 1]);
  const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const entries = sizes.map((s, i) => { const e = Buffer.alloc(16); e.writeUInt8(s >= 256 ? 0 : s, 0); e.writeUInt8(s >= 256 ? 0 : s, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(pngs[i].length, 8); e.writeUInt32LE(offset, 12); offset += pngs[i].length; return e; });
  fs.writeFileSync(path.join(OUT, "icon.ico"), Buffer.concat([header, ...entries, ...pngs]));
  console.log("icône écrite :", sizes.join(", "));
  app.quit();
});
