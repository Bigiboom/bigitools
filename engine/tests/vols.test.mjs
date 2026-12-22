// Carte des vols : destination du guide entourée et reliée au départ, dans les deux fenêtres du jeu ; noms de vols des guides.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AddonUI } from "./sim/addon.mjs";
import { toLua } from "../src/guideplan.js";
import { taxiId, _taxiNames } from "../src/taxi.js";

const GUIDES = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "guides");

// départ : point 1 « Ville A », joueur à côté ; cible à 6 km, près du point 3 ; vol en deux étapes par le point 2
const NET = { n: [{ c: 0, X: 0, Y: 0, n: "Ville A", k: "vol", t: 101 }, { c: 0, X: 3000, Y: 0, n: "Ville B", k: "vol", t: 102 }, { c: 0, X: 6000, Y: 0, n: "Ville C", k: "vol", t: 103 }],
  e: [[1, 2, 100, "vol"], [2, 3, 100, "vol"]], tp: [] };
function scene({ act = { t: "goto", x: "Aller plus loin" }, modern = false, target = { c: 0, X: 6050, Y: 0 }, states = [0, 1, 1], ids = true } = {}) {
  const U = new AddonUI();
  const plan = { v: 1, key: "V1", t: 1, net: NET, cur: { id: "vol", title: "Test", quests: {}, ek: [], steps: [{ i: 1, a: [{ ...act, at: target }], g: target, z: "Zone" }] } };
  U.run(`SIM = { now = 100, level = 20, xp = 0, xpMax = 1000, money = 0, bind = "", log = {}, bag = {}, equip = {}, done = {}, free = 10, hs = 100 }
    BigiToolsDB = { chars = { V1 = {} } } BigiToolsKey = "V1" BigiToolsPlans = { V1 = function() return ${toLua(plan)} end }
    NAMES = { "Ville A, Zone", "Ville B, Zone", "Ville C, Zone" } ST = { ${states.join(", ")} }
    function NumTaxiNodes() return ${modern ? 0 : 3} end
    function TaxiNodeName(i) return NAMES[i] end
    function TaxiNodeGetType(i) return ({ [0] = "CURRENT", "REACHABLE", "DISTANT" })[ST[i]] end
    function GetTaxiMapID() return 1464 end
    C_TaxiMap = { GetAllTaxiNodes = function() local o = {} for i = 1, 3 do o[i] = { nodeID = 100 + i, slotIndex = i, name = NAMES[i], state = ST[i] } end return ${ids ? "o" : "{}"} end }
    function GetNumRoutes(s) return s - 1 end
    function TaxiGetNodeSlot(_, hop, src) return src and hop or hop + 1 end`);
  if (modern) U.run(`FlightMapFrame = CreateFrame("Frame", "FlightMapFrame") FlightMapFrame.ScrollContainer = CreateFrame("Frame")
    PINS = {} for i = 1, 3 do PINS[i] = CreateFrame("Frame", "Pin" .. i) PINS[i].taxiNodeData = { slotIndex = i } end
    FlightMapFrame.EnumeratePinsByTemplate = function() local i = 0 return function() i = i + 1 return PINS[i] end end`);
  else U.run(`TaxiFrame = CreateFrame("Frame", "TaxiFrame") TaxiRouteMap = CreateFrame("Frame", "TaxiRouteMap") for i = 1, 3 do CreateFrame("Button", "TaxiButton" .. i) end`);
  U.at({ cont: 0, X: 5, Y: 0 }); U.run('Fire("PLAYER_LOGIN")'); U.frame(0.6);
  U.run('Fire("TAXIMAP_OPENED")');
  return U;
}
const seen = (U) => U.run(`local l = {} for _, o in ipairs(FRAMES) do if o.parent == BigiToolsTaxiLayer and BigiToolsTaxiLayer and BigiToolsTaxiLayer.shown and o.shown then
  l[#l + 1] = o.kind == "Line" and (o.from.name .. ">" .. o.to.name) or o.kind == "FontString" and o.text or ("@" .. tostring((rawget(o, "at") or {}).name)) end end table.sort(l) return table.concat(l, " | ")`);
const noError = (U) => assert.equal(U.run("return BigiToolsDB.guideError and BigiToolsDB.guideError.err"), null);

test("ancienne fenêtre des vols : destination finale entourée, vol tracé étape par étape", () => {
  const U = scene();
  assert.equal(seen(U), "@TaxiButton3 | @TaxiButton3 | Destination : Ville C | TaxiButton1>TaxiButton2 | TaxiButton2>TaxiButton3"); noError(U);
  U.run('Fire("TAXIMAP_CLOSED")'); assert.equal(seen(U), "", "fenêtre fermée : plus rien");
});
test("fenêtre des vols moderne : mêmes repères", () => {
  const U = scene({ modern: true });
  assert.equal(seen(U), "@Pin3 | @Pin3 | Destination : Ville C | Pin1>Pin2 | Pin2>Pin3"); noError(U);
});
test("client sans identifiants de vol : destination retrouvée par son nom", () => {
  assert.match(seen(scene({ ids: false })), /Destination : Ville C/);
});
test("vol demandé par l'étape du guide : il passe avant le trajet calculé", () => {
  assert.match(seen(scene({ act: { t: "fly", x: "Prendre le vol pour Ville B", nd: 102 } })), /Destination : Ville B/);
});
test("destination non découverte, cible à côté, option coupée : aucun faux tracé", () => {
  const near = { c: 0, X: 200, Y: 0 };
  assert.equal(seen(scene({ act: { t: "fly", x: "Vol", nd: 103 }, target: near, states: [0, 1, 2] })), "Point de vol non découvert : Ville C");
  assert.equal(seen(scene({ target: near })) || "", "");
  const U = scene(); U.run('BigiToolsDB.noTaxiPath = true Fire("TAXIMAP_OPENED")'); assert.equal(seen(U), "");
});

test("vols des guides : chaque destination a un point de vol de la bonne faction", () => {
  const missing = new Set();
  const read = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { read(f); continue; }
    if (!f.endsWith(".json")) continue;
    const g = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const s of g.steps || []) for (const a of s.actions || []) if (a.t === "fly" && !a.node) {
      const sides = g.faction ? [g.faction === "Horde"] : [true, false];
      if (!sides.some((h) => taxiId(a.dest, h))) missing.add(`${e.name} : ${a.dest}`);
    }
  } };
  read(GUIDES);
  assert.deepEqual([...missing], []);
  assert.equal(taxiId("Booty Bay", true), 18); assert.equal(taxiId("The Crossroads", true), 25); assert.equal(taxiId("Booty Bay"), null);
  assert.ok(Object.keys(_taxiNames).length > 90);
});
