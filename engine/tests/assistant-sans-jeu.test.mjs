// Jeu désinstallé ou disque débranché après une installation complète : l'assistant ne bloque pas l'accès aux données déjà enregistrées.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ecran, dors } from "./fixtures/faux-ecran.mjs";

const E = await ecran({ moteur: async (m) => (m === "characters" ? [{ key: "R-A", name: "A", realm: "R", class: "Mage", level: 20, updated: "2026-12-24T00:00:00Z" }] : m === "status" ? { files: [], markets: [] } : null) });
after(() => setTimeout(() => process.exit(), 50).unref());
const ouvre = async (s) => {
  globalThis.__etat = s;
  E.joue("Object.assign(G,{setup:{status:async()=>__etat,done:async()=>true},bigiui:{etat:async()=>null}})");
  E.el("#setup").hidden = true;
  await E.joue("openSetup(false)"); await dors(200);
  return { visible: !E.el("#setup").hidden, bloque: !!E.el("#setup-ok").disabled, texte: E.el("#setup-ok").textContent };
};
const sansJeu = { wowOk: false, wowDir: "", addon: { have: null }, assetsMissing: 0 };
test("installation déjà terminée, jeu introuvable : on peut continuer", async () => {
  assert.deepEqual(await ouvre({ ...sansJeu, gameDb: true, done: true }), { visible: true, bloque: false, texte: "Continuer sans le jeu" });
});
test("première installation sans jeu : le dossier reste nécessaire", async () => {
  assert.equal((await ouvre({ ...sansJeu, gameDb: false, done: false })).bloque, true);
});
