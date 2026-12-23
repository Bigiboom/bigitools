// Raccord entre l'app et l'installateur BigiTools + BigiUI (engine\src\bigiui.js) : demandes de l'écran, reprise après une coupure,
// mises à jour. Le service de données est mis en pause pendant une opération : il surveille et écrit dans les mêmes dossiers.
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");

module.exports = function bigiui({ app, ipcMain, shell, root, wowDir, candidats, send, pause }) {
  let mod = null, occupe = null, quitter = false;
  const M = async () => (mod ||= await import(pathToFileURL(path.join(root, "engine", "src", "bigiui.js")).href));
  // BigiUI : livré dans l'installeur (payload\bigiui) ; en développement, paquet préparé ou dépôt voisin
  const paquet = {
    bigitools: path.join(root, "addon", "BigiTools"),
    bigiui: [path.join(root, "bigiui", "BIGILUA"), path.join(root, "app", "paquet-bigiui", "BIGILUA"), path.join(root, "..", "BIGILUA", "addon", "BIGILUA")].find((d) => fs.existsSync(path.join(d, "BIGILUA.toc"))) || path.join(root, "bigiui", "BIGILUA"),
  };
  const clients = async () => (await M()).clients(candidats, wowDir);
  // seuls les dossiers de jeu détectés sont acceptés
  const choisi = async (dir) => { const c = (await clients()).find((x) => x.dir === dir); if (!c) throw new Error("Dossier du jeu non reconnu."); return c.dir; };
  let dernier = 0;
  const avance = (a) => { const t = Date.now(); if (t - dernier < 60 && a.part < 1) return; dernier = t; send("bigiui:avance", a); };
  async function opere(nom, fn) {
    if (occupe) return { ok: false, error: "Une opération est déjà en cours." };
    occupe = nom;
    let reprend = null;
    try { reprend = await pause(); return await fn(); }
    catch (e) { console.error("[bigiui]", nom, e); return { ok: false, code: e.code || null, error: String(e.message || e) }; }
    finally { occupe = null; reprend?.(); if (quitter) app.quit(); }
  }
  const demande = (canal, fn) => ipcMain.handle(canal, async (_, p) => { try { return await fn(p || {}); } catch (e) { return { ok: false, error: String(e.message || e) }; } });

  demande("bigiui:clients", clients);
  demande("bigiui:plan", async ({ dir }) => {
    const m = await M(), w = await choisi(dir);
    if (!occupe && m.etat(w).interrompu) await opere("reprise", () => m.repare(w));
    return { ok: true, dir: w, ...(await m.plan(w, paquet)) };
  });
  demande("bigiui:ouvert", async ({ dir }) => ({ ok: true, ouvert: await (await M()).jeuOuvert(await choisi(dir)) }));
  demande("bigiui:installe", ({ dir, cles }) => opere("installation", async () => (await M()).installe(await choisi(dir), paquet, (cles || []).map(String), { avance })));
  demande("bigiui:revient", ({ dir, reglages }) => opere("retour", async () => (await M()).revient(await choisi(dir), { reglages: !!reglages, avance })));
  demande("bigiui:maj", ({ dir }) => opere("mise à jour", async () => (await M()).metAJour(await choisi(dir), paquet, { avance })));
  demande("bigiui:etat", async () => { const m = await M(), c = (await clients()).find((x) => x.actif); return c ? { ok: true, ...c, maj: m.aMettreAJour(c.dir, paquet).map(({ nom, version }) => ({ nom, version })), livre: m.versionDe(paquet.bigiui) } : { ok: false }; });
  demande("bigiui:montre", async ({ dir, dossier }) => { const p = path.resolve(await choisi(dir), String(dossier || "")); if (p.startsWith(path.resolve(dir)) && fs.existsSync(p)) shell.showItemInFolder(p); return { ok: true }; });

  // Au lancement : opération interrompue reprise, copie de l'historique WIM retirée une fois lue, BigiUI mis à jour avec l'app.
  // Jeu ouvert : rien n'est touché, la mise à jour reste proposée dans le panneau d'état.
  async function auLancement() {
    const m = await M();
    for (const c of await clients()) {
      try {
        if (c.interrompu) { if (await m.jeuOuvert(c.dir)) continue; const r = await opere("reprise", () => m.repare(c.dir)); send("bigiui:info", { type: "reprise", resultat: r }); }
        if (!m.etat(c.dir).installe) continue;
        await m.nettoieWim(c.dir);
        const l = m.aMettreAJour(c.dir, paquet);
        if (!l.length) continue;
        if (await m.jeuOuvert(c.dir)) { send("bigiui:info", { type: "attente", maj: l.map(({ nom, version }) => ({ nom, version })) }); continue; }
        const r = await opere("mise à jour", () => m.metAJour(c.dir, paquet));
        send("bigiui:info", { type: "maj", ...r });
      } catch (e) { console.error("[bigiui] lancement", e); }
    }
  }
  setTimeout(auLancement, 9000);
  // Fermeture demandée en pleine opération : attendue. Une coupure franche est reprise au lancement suivant.
  app.on("before-quit", (e) => { if (occupe) { e.preventDefault(); quitter = true; } });
};
