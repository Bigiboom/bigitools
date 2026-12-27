// Relecture 21 : voix des réglages, mise à jour demandée au Conseiller, anneau qui revient, mode donjon d'un autre personnage, alerte de groupe.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { AddonUI } from "./sim/addon.mjs";
import { ringAddon } from "./sim/anneau.mjs";

const lit = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8").replace(/\r/g, ""), APP = lit("app/renderer/app.js");
const entiere = (nom) => { const i = APP.search(new RegExp(`^(?:async )?function ${nom}\\(`, "m")); assert.ok(i >= 0, nom); return APP.slice(i, APP.indexOf("\n}", i) + 2); };
const joue = (portee, code) => new Function(...Object.keys(portee), code)(...Object.values(portee));

test("réglages ouverts sans catalogue : les voix choisies restent", () => {
  const ecrit = [], ecoute = {}, champ = { value: "0.5", textContent: "" };
  const box = { dataset: { sndK: "recv" }, addEventListener: (n, f) => { ecoute[n] = f; } };
  const $ = (s) => (/^\[data-snd-id/.test(s) ? null : champ), $$ = (s) => (s === "[data-snd-k]" ? [box] : []);
  joue({ $, $$, soundPref: () => ({ ids: [1, 2, 3], vol: 1 }), soundSave: (k, p) => ecrit.push(p), pl: (n, a) => `${n} ${a}`, playId() {}, playSound() {} }, `${entiere("sndBind")}\nsndBind();`);
  assert.deepEqual(ecrit, [], "ouvrir la page n'enregistre rien");
  ecoute.change(); assert.deepEqual(ecrit, [{ ids: [1, 2, 3], vol: 0.5 }], "régler le volume garde les voix");
});

test("« Tout mettre à jour » du Conseiller : l'avis dit ce qui s'est passé", async () => {
  const avis = async (r) => {
    const dits = [], clics = {}, bouton = (n) => ({ addEventListener: (_, f) => { clics[n] = f; } });
    const el = { querySelector: (s) => (s === ".confirm-btns" ? {} : bouton(s)), remove() {} };
    joue({ document: { createElement: () => el }, $: () => ({ appendChild() {} }), esc: String, call: async () => r, toast: (t) => dits.push(t), resetAddonConsole() {}, pl: (n, a) => `${n} ${a}` }, `${entiere("addonConfirm")}\naddonConfirm("updateAll", {}, "addons");`);
    await clics["[data-ok]"](); return dits.join();
  };
  assert.match(await avis({ updated: [], reporte: true }), /reportées : le jeu est ouvert/);
  assert.match(await avis({ updated: [] }), /Rien à mettre à jour/);
  assert.match(await avis({ updated: [{ addon: "A", ok: false, error: "réseau" }] }), /Aucun addon mis à jour.*Échecs : A \(réseau\)/);
  assert.match(await avis({ updated: [{ addon: "A", ok: true }] }), /1 addon<\/b> mis à jour : A/);
});

test("anneau remplacé par le bloc faute de place : il revient quand la minicarte reprend sa taille", () => {
  const a = ringAddon(), vu = () => a.run("return tostring(BigiToolsLiveRing:IsShown() and true or false)");
  const passe = (s) => a.run(`for i = 1, ${s * 5} do SIM.now = SIM.now + .21 for _, f in ipairs({ BigiToolsLiveRing, BigiToolsLiveStrip or BigiToolsLive }) do if f and f:IsShown() and f.scripts.OnUpdate then f.scripts.OnUpdate(f, .21) end end end`);
  passe(2); assert.equal(vu(), "true");
  a.run("LARGE = Minimap.GetWidth HAUT = Minimap.GetHeight Minimap.GetWidth = function() return LARGE() * 1.6 end Minimap.GetHeight = Minimap.GetWidth"); passe(3); assert.equal(vu(), "false", "trop grand : bloc");
  a.run("Minimap.GetWidth, Minimap.GetHeight = LARGE, HAUT"); passe(5); assert.equal(vu(), "true", "l'anneau est revenu");
});

test("mode donjon : la fiche demandée pour un personnage ne s'affiche pas chez un autre", async () => {
  const corps = { innerHTML: "" }, state = { key: "A" }; let rend;
  const p = joue({ $: (s) => (s === "#dmode" ? {} : corps), state, DMODE: {}, call: () => new Promise((ok) => { rend = ok; }), esc: String, icon: () => "" }, `${entiere("openDungeonMode")}\nreturn openDungeonMode("Mortemines");`);
  state.key = "B"; rend({ error: "fiche de A" }); await p;
  assert.doesNotMatch(corps.innerHTML, /fiche de A/);
  assert.match(entiere("persoChange"), /obtainTok\+\+/);
});

test("alerte de groupe : un lien ne montre que son nom, la coupe garde des lettres entières", () => {
  const U = new AddonUI(); U.run(`SIM = { now = 1000 } UnitName = function() return "Testeur" end UnitFullName = function() return "Testeur", "Essai" end time = time or os.time PRINTS = {} print = function(...) PRINTS[#PRINTS + 1] = tostring((...)) end IsInInstance = nil Ambiguate = nil
    BigiToolsDB = {} BigiToolsNeeds = { chars = { ["Testeur-Essai"] = { { key = "a", name = "Mortemines", tags = { "deadmines", "dm" } } } } }`);
  U.run(lit("addon/BigiTools/Radar.lua"), "Radar.lua"); U.run('Fire("PLAYER_ENTERING_WORLD")');
  const dit = (m, qui) => U.run(`PRINTS = {} Fire("CHAT_MSG_CHANNEL", "${m}", "${qui}") return PRINTS[1]`);
  const lien = dit("LFM dm need tank |cff1eff00|Hquest:166:22|h[La Confrérie]|h|r", "Un"); assert.match(lien, /\[La Confrérie\] »/); assert.doesNotMatch(lien, /Hquest/);
  for (const n of [0, 1]) assert.doesNotMatch(dit(`LFM dm need tank ${"x".repeat(n)}${"é".repeat(90)}`, `Deux${n}`), /\uFFFD/);
});
