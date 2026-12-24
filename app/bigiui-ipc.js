// Raccord entre l'app et l'installateur BigiTools + BigiUI (engine\src\bigiui.js) : demandes de l'écran, reprise après une coupure,
// mises à jour. Le service de données est mis en pause pendant une opération : il surveille et écrit dans les mêmes dossiers.
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");

// voisin : dossier de travail de BigiUI, installable à la main en développement, jamais tout seul
function trouve(root) {
  const la = (d) => fs.existsSync(path.join(d, "BIGILUA.toc")), livre = [path.join(root, "bigiui", "BIGILUA"), path.join(root, "app", "paquet-bigiui", "BIGILUA")];
  const pret = livre.find(la), dev = path.join(root, "..", "BIGILUA", "addon", "BIGILUA"), voisin = !pret && la(dev);
  return { bigitools: path.join(root, "addon", "BigiTools"), bigiui: pret || (voisin ? dev : livre[0]), voisin };
}

module.exports = function bigiui({ app, ipcMain, shell, root, wowDir, candidats, send, pause, attente = 9000, relance = 30000 }) {
  let mod = null, occupe = null, quitter = false;
  const M = async () => (mod ||= await import(pathToFileURL(path.join(root, "engine", "src", "bigiui.js")).href));
  // BigiUI : livré dans l'installeur (payload\bigiui) ; en développement, paquet préparé ou dépôt voisin
  const { voisin, ...paquet } = trouve(root);
  const clients = async () => (await M()).clients(candidats, wowDir);
  // seuls les dossiers de jeu détectés sont acceptés
  const choisi = async (dir) => { const c = (await clients()).find((x) => x.dir === dir); if (!c) throw new Error("Dossier du jeu non reconnu."); return c.dir; };
  let dernier = 0, phase = null;
  const avance = (a) => { const t = Date.now(); if (t - dernier < 60 && a.part < 1 && a.phase === phase) return; dernier = t; phase = a.phase; send("bigiui:avance", a); };
  async function opere(nom, fn, moteur = true) { // moteur : à mettre en pause
    if (occupe) return { ok: false, code: "occupe", error: "Une opération est déjà en cours." };
    occupe = nom;
    let reprend = null;
    try { if (moteur) reprend = await pause(); return await fn(); }
    catch (e) { console.error("[bigiui]", nom, e); return { ok: false, code: e.code || null, error: String(e.message || e) }; }
    finally { occupe = null; reprend?.(); if (quitter) app.quit(); }
  }
  const demande = (canal, fn) => ipcMain.handle(canal, async (_, p) => { try { return await fn(p || {}); } catch (e) { return { ok: false, error: String(e.message || e) }; } });

  demande("bigiui:clients", clients);
  demande("bigiui:plan", async ({ dir }) => {
    const m = await M(), w = await choisi(dir);
    let r = null;
    if (!occupe && m.etat(w).interrompu) r = await opere("reprise", () => m.repare(w, { compte: false }));
    return { ok: true, dir: w, ...(r?.ok === false && r.code !== "jeu" && { refus: m.lisible(Object.assign(new Error(r.error), { code: r.code }), w) }), ...(await m.plan(w, paquet)) };
  });
  demande("bigiui:ouvert", async ({ dir }) => ({ ok: true, ouvert: await (await M()).jeuOuvert(await choisi(dir)) }));
  demande("bigiui:installe", ({ dir }) => opere("installation", async () => (await M()).installe(await choisi(dir), paquet, { avance })));
  demande("bigiui:anciens", async ({ dir }) => { const m = await M(), w = await choisi(dir || (await clients()).find((x) => x.actif)?.dir); return { ok: true, dir: w, ouvert: await m.jeuOuvert(w), groupes: m.liste(w).filter((g) => g.ancien || g.desactive) }; });
  demande("bigiui:reprend", ({ dir, cles }) => opere("reprise d'un addon", async () => (await M()).reprend(await choisi(dir), (cles || []).map(String), { avance })));
  demande("bigiui:revient", ({ dir, reglages }) => opere("retour", async () => (await M()).revient(await choisi(dir), { reglages: !!reglages, collecte: true, avance })));
  demande("bigiui:maj", ({ dir }) => opere("mise à jour", async () => (await M()).metAJour(await choisi(dir), paquet, { avance })));
  demande("bigiui:etat", async () => { const m = await M(), c = (await clients()).find((x) => x.actif); return c ? { ok: true, ...c, maj: m.aMettreAJour(c.dir, paquet).map(({ nom, version }) => ({ nom, version })), livre: m.versionDe(paquet.bigiui) } : { ok: false }; });
  demande("bigiui:montre", async ({ dir, dossier }) => { const p = path.resolve(await choisi(dir), String(dossier || "")); if (p.startsWith(path.resolve(dir)) && fs.existsSync(p)) shell.showItemInFolder(p); return { ok: true }; });

  // Au lancement : opération interrompue reprise, copie de l'historique WIM retirée une fois lue, BigiUI mis à jour avec l'app.
  // Jeu ouvert : rien n'est touché, la mise à jour reste proposée dans le panneau d'état.
  const annonces = new Set();
  async function auLancement() {
    let attend = false;
    const m = await M(), plusTard = () => setTimeout(auLancement, 5000).unref?.(); // opération lancée depuis l'écran : son journal n'est pas celui d'une coupure
    for (const { dir } of await clients()) {
      try {
        if (occupe) return plusTard();
        const ouvert = await m.jeuOuvert(dir);
        if (occupe) return plusTard();
        if (m.etat(dir).interrompu) {
          if (ouvert) { // repris dès que le jeu est fermé, sans relancer l'app
            attend = true;
            if (m.etat(dir).coupe && !annonces.has(dir)) { annonces.add(dir); send("bigiui:info", { type: "interrompue" }); }
            continue;
          }
          const r = await opere("reprise", () => m.repare(dir));
          if (r?.code === "occupe") return plusTard();
          // fichier tenu par un antivirus ou un autre programme : nouvel essai tout seul, annoncé une seule fois
          if (r?.ok === false || m.etat(dir).coupe) {
            attend = true;
            if (!annonces.has(`echec ${dir}`)) { annonces.add(`echec ${dir}`); send("bigiui:info", { type: "reprise", resultat: { ...r, error: `${m.lisible(Object.assign(new Error(r?.error || ""), { code: r?.code }), dir)} Nouvel essai automatique toutes les ${Math.round(relance / 1000)} secondes.` } }); }
            continue;
          }
          annonces.delete(`echec ${dir}`);
          if (r) send("bigiui:info", { type: "reprise", resultat: r });
        }
        if (!m.etat(dir).installe) continue;
        await opere("historique WIM", () => m.nettoieWim(dir), false);
        await opere("TSM", () => m.sansTsmEnJeu(dir), false);
        const l = voisin ? [] : m.aMettreAJour(dir, paquet);
        if (!l.length) continue;
        if (ouvert) { if (annonces.has(`maj ${dir}`)) continue; annonces.add(`maj ${dir}`); send("bigiui:info", { type: "attente", maj: l.map(({ nom, version }) => ({ nom, version })) }); continue; }
        const r = await opere("mise à jour", () => m.metAJour(dir, paquet));
        if (r?.code === "occupe") return plusTard();
        send("bigiui:info", { type: "maj", ...r });
      } catch (e) { console.error("[bigiui] lancement", e); }
    }
    if (attend) setTimeout(auLancement, relance).unref?.();
  }
  // l'application TSM peut réinstaller son addon à tout moment
  setInterval(async () => { try { const m = await M(); for (const { dir, installe } of await clients()) if (installe && !occupe) await opere("TSM", () => m.sansTsmEnJeu(dir), false); } catch (e) { console.error("[bigiui] TSM", e); } }, 5 * 60e3).unref?.();
  if (!attente) auLancement.fini = auLancement(); else setTimeout(auLancement, attente);
  // Fermeture demandée en pleine opération : attendue. Une coupure franche est reprise au lancement suivant.
  app.on("before-quit", (e) => { if (occupe) { e.preventDefault(); quitter = true; } });
  return { occupe: () => !!occupe, lancement: () => auLancement.fini, auLancement };
};
module.exports.trouve = trouve;
