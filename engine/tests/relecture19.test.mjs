// Relecture 19 : détail des accès, plan de métier, conversations, apparence en 3D.
import "./env.mjs";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ecran, dors } from "./fixtures/faux-ecran.mjs";

let repond = () => null;
const { joue } = await ecran({ moteur: (m, p) => repond(m, p) });
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 300); });

test("Accès : le détail ouvert reste affiché pendant sa relecture en direct", async () => {
  let rend; repond = (m) => (m === "accessDetail" ? new Promise((ok) => { rend = ok; }) : null);
  joue(`ACC.sel = { inst: "i", key: "A-X" }; ACC.data = { persos: [{ key: "A-X", level: 60 }], instances: [{ key: "i", nom: "Antre", type: "raid", joueurs: 40, niveaux: [60, 60], quetes: {}, acces: [{ id: "a", persos: { "A-X": { statut: "en cours" } } }] }] }; accDetail()`);
  await dors(20); assert.match(joue(`$("#acc-detail").innerHTML`), /Chargement/);
  rend({ error: "vide" }); await dors(40); assert.match(joue(`$("#acc-detail").innerHTML`), /Antre/);
  joue("accDetail()"); await dors(20); assert.match(joue(`$("#acc-detail").innerHTML`), /Antre/, "pas de clignotement"); rend({ error: "vide" }); await dors(20);
});

test("Conversations : une ancienne qui sert de nouveau n'est plus jetée", () => {
  joue(`conv.list = Array.from({ length: 70 }, (_, i) => ({ id: "c" + i, title: "t", created: 1, messages: [] })); conv.current = "c69"`);
  assert.equal(joue(`convGardees().some((c) => c.id === "c69")`), false);
  joue(`sendPrompt("bonjour").catch(() => {})`); // le reste de l'envoi n'est pas l'objet de l'essai
  assert.equal(joue(`convGardees()[0].id`), "c69");
});

test("Vue 3D : les retouches vont au personnage qui les a reçues", async () => {
  joue(`C3D.phase = "ready"; C3D.looks = {}; C3D.shown = null; C3D.wv = { executeJavaScript: async (c) => (/chrCustActiveChoices\\)\\)/.test(c) ? [{ optionID: 1, choiceID: 9 }] : 1) };`);
  joue(`char3dShow("A-X", { equipment: {}, raceFile: "Orc", sex: 2 })`); await dors(30);
  joue("char3dLook(true)"); await dors(20);
  joue(`char3dShow("B-X", { equipment: {}, raceFile: "Orc", sex: 2 })`); await dors(1300);
  assert.deepEqual(JSON.parse(joue("JSON.stringify(Object.keys(C3D.looks))")), ["A-X"]);
  assert.equal(joue("C3D.want.key"), "B-X"); assert.equal(joue("C3D.want.choices.length"), 0); assert.equal(joue("C3D.looking"), false);
});
