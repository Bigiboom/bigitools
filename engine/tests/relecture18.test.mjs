// Relecture 18 : trajets tardifs, guide gardé pendant une panne d'un instant, infobulle sur deux marchés.
import "./env.mjs";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ecran, dors } from "./fixtures/faux-ecran.mjs";
import { AddonUI } from "./sim/addon.mjs";

let repond = () => null;
const { joue } = await ecran({ moteur: (m, p) => repond(m, p) });
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 300); });

test("Grotte introuvable : ni rouverte en boucle, ni bloquée pour toujours", async () => {
  let n = 0; repond = (m) => { if (m === "caveImage") { n++; throw new Error("coupé"); } return null; };
  joue(`MAPV.world = { period: 200, height: 64, conts: { 1: { ox: 0, oy: 0, k: 1 } } }; MAPV.W = 800; MAPV.H = 600; MAPV.zones = []; MAPV.contCenter = {}; MAPV.drawnZone = null; MAPV.cave = null; MAPV.cx = 5; MAPV.cy = 5; MAPV.s = 64;
    MAPV.caves = [{ id: 7, name: "G", cont: 1, g: [4, 4, 6, 6] }];`);
  joue("showCave(7, true)"); await dors(60);
  assert.equal(n, 1); assert.equal(joue("MAPV.cave"), null);
  for (let i = 0; i < 5; i++) { joue("showCave(7, true)"); await dors(10); }
  assert.equal(n, 1, "pas de boucle");
  joue("MAPV.caveEchec.fin = 0; showCave(7, true)"); await dors(60);
  assert.equal(n, 2, "nouvel essai plus tard");
});

test("Trajet : la réponse demandée pour un autre personnage est ignorée", async () => {
  let rend; repond = (m) => (m === "mapPlan" ? new Promise((ok) => { rend = ok; }) : null);
  joue(`state.key = "A-X"; MAPV.plan = null; mapRouteTo({ zone: 1, x: 1, y: 1 })`); await dors(20);
  joue(`state.key = "B-X"`); rend({ target: null, points: [] }); await dors(40);
  assert.equal(joue("MAPV.plan"), null);
});

test("Guide : une panne d'un instant garde l'étape, la troisième s'affiche", async () => {
  repond = (m) => { if (m === "guideState") throw new Error("Moteur redémarré : réessayer."); return null; };
  joue(`state.key = "A-X"; GUIDE.on = true; GUIDE.busy = false; GUIDE.rates = 0; GUIDE.dataKey = "A-X"; GUIDE.data = { guideId: "g", step: 3, lines: [] }; qgRender = () => {};`);
  for (const attendu of [undefined, undefined, "Moteur redémarré : réessayer."]) { joue("qgRefresh(true)"); await dors(30); assert.equal(joue("GUIDE.data.error"), attendu); }
});

test("Infobulle : personnage inconnu, pas de prix d'un autre marché ; raison jamais coupée dans une lettre", () => {
  const code = fs.readFileSync(new URL("../../addon/BigiTools/Tooltip.lua", import.meta.url), "utf8");
  const montre = (items) => {
    const U = new AddonUI();
    U.run(`TT = { l = {}, GetItem = function() return nil end, AddDoubleLine = function(s, a, b) s.l[#s.l+1] = tostring(a) .. tostring(b) end, AddLine = function(s, a) s.l[#s.l+1] = tostring(a) end, Show = function() end }
      UnitName = function() return "Neuf" end UnitFullName = function() return "Neuf", "Un" end GetRealmName = function() return "Un" end
      strtrim = strtrim or function(s) return (s:gsub("^%s+", ""):gsub("%s+$", "")) end TooltipDataProcessor = { AddTooltipPostCall = function(_, f) POSTE = f end } Enum = Enum or {} Enum.TooltipDataType = { Item = 0 }
      BigiToolsItems = ${items}`);
    U.run(code); U.run("POSTE(TT, { id = 42 }) SORTIE = table.concat(TT.l, '|')");
    return U.run("return SORTIE");
  };
  const p = "{ [42] = { 100, 1, 17, 90, 12 } }";
  assert.match(montre(`{ c = {}, m = { x = ${p} } }`), /HV/);
  assert.equal(montre(`{ c = {}, m = { x = ${p}, y = ${p} } }`), "");
  for (let n = 40; n < 46; n++) {
    const t = montre(`{ c = { ["Neuf-Un"] = { n = "Neuf", m = "x", v = { [42] = "g:${"a".repeat(n)}ééééé" } } }, m = {} }`);
    assert.ok(!String(t).includes("\uFFFD"), t); assert.match(String(t), /…/);
  }
});
