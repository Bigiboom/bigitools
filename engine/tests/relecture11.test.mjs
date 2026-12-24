// Défauts trouvés à la onzième relecture : chaque essai échoue sur le code d'avant la correction. Personnages inventés, base du jeu de test.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { loadChars, cleanup } from "./env.mjs"; await loadChars(); after(cleanup);
const GA = await import("../src/gather.js"), TR = await import("../src/travel.js"), PO = await import("../src/pois.js"), A = await import("../src/addons.js"), P = await import("../src/pathing.js"), { dbs } = await import("../src/knowledge.js"), { __test: T } = await import("../src/guides.js"), { AddonUI } = await import("./sim/addon.mjs"), { NavSim } = await import("./sim/nav.mjs");
const MOI = dbs().P.prepare("SELECT key FROM character LIMIT 1").get().key, lua = (f) => fs.readFileSync(new URL(`../../addon/BigiTools/${f}.lua`, import.meta.url), "utf8").replace(/\r/g, "");

test("récolte : le minerai demandé, pas celui dont le nom est contenu dedans", () => {
  for (const [dit, attendu] of [["thorium", "Petit filon de thorium"], ["riche filon de thorium", "Riche filon de thorium"], ["vrai-argent", "Gisement de vrai-argent"], ["Gisement de sombrefer", "Gisement de sombrefer"], ["or", "Filon d'or"], ["étain", "Filon d'étain"], ["un filon d’argent", "Filon d'argent"]])
    assert.deepEqual(GA.gatherPlan(MOI, "Minage", { noeud: dit }).chosen, [attendu], dit);
});

test("pierre de foyer : l'auberge du lieu nommé, rien si on ne sait pas laquelle", () => {
  const ou = (l, h) => { const w = TR.innOf(l, h); return w && [Math.round(w.x), Math.round(w.y)]; };
  assert.deepEqual(ou("La Croisée", true), [52, 30]); assert.deepEqual(ou("Cabestan", true), [62, 39]); assert.deepEqual(ou("Camp Taurajo", true), [46, 59]); assert.deepEqual(ou("Baie-du-Butin", true), [27, 77]);
  assert.deepEqual(ou("Baie-du-Butin", false), [27, 77]); assert.deepEqual(ou("Campement Grom'gol", true), [32, 30]); assert.equal(TR.innOf("Les Tarides", true), null); assert.ok(TR.innOf("Orgrimmar", true));
});

test("flèche : le vrai chemin est retenté en approchant d'une cible au bout d'un grand détour", () => {
  const r = TR.toWorld({ uimap: TR.zoneByName("Hautes-terres d'Arathi"), x: 83.4, y: 32.1 }), C = [r.wx, r.wy], S = new NavSim(); S.load(0);
  S.run(`function VA(a, b) local j = BigiToolsNav.job(0, a, b, ${C[0]}, ${C[1]}, { horde = true }) for i = 1, 5000 do local w, e = j:step(4000) if w then return string.format("%.0f %d", w.yards, #w.pts) end if e ~= "busy" then return "rien" end end end`);
  // la recherche courte avait échoué de loin (900 m) ; à 257 m à vol d'oiseau, le chemin en fait près de trois fois plus
  S.run(`BigiToolsNav.map(0).farOnly = { ["${Math.floor(C[0] + .5)}:${Math.floor(C[1] + .5)}:true"] = 900 }`);
  const pres = [C[0] + 129, C[1] - 223], app = P.groundDists(0, P.worldToBlock(...pres), [P.worldToBlock(...C)], { horde: true })[0].yards, jeu = Number(S.run(`return VA(${pres[0]}, ${pres[1]})`).split(" ")[0]);
  assert.ok(app > 600 && Math.abs(jeu - app) < app * .15, `flèche ${jeu}, app ${app}`);
});

test("maître des portails : sa liste ne remplace pas celle du maître de classe", () => {
  const t = fs.readFileSync(new URL("./addon-collecte.test.mjs", import.meta.url), "utf8"), a = new AddonUI(); a.run(/const CLIENT = `([\s\S]*?)`;/.exec(t)[1] + /const FRAMES = `([\s\S]*?)`;/.exec(t)[1] + `
BigiToolsDB = { chars = { ["Testeur-Essai"] = {} } } C_Trainer = { GetTrainerType = function() return 0 end } L = { { "Boule de feu", "available", 20, "Rang 4" } }
function GetNumTrainerServices() return #L end function GetTrainerServiceCost() return 900 end function GetTrainerServiceLevelReq(i) return L[i][3] end function GetTrainerServiceInfo(i) return L[i][1], L[i][2], 135812, L[i][3], L[i][4] end`);
  a.run(lua("Trainer"), "Trainer.lua"); a.run('Fire("TRAINER_SHOW") L = { { "Téléportation : Orgrimmar", "used", 20, "" }, { "Portail : Orgrimmar", "unavailable", 40, "" } } Fire("TRAINER_SHOW")');
  assert.equal(a.run('return BigiToolsDB.chars["Testeur-Essai"].classTrainer.services[1].name'), "Boule de feu");
  // relevé d'un ancien addon, déjà remplacé : le guide n'en conclut rien
  const C = T.charState(MOI), r = T.action({ t: "trainer", class: "MAGE" }, { ...C, level: 26, d: { ...C.d, classTrainer: { level: 20, services: [{ name: "Portail : Orgrimmar", sub: "", cat: "unavailable", level: 40 }] } }, spellNames: new Set() }, { id: "x" }); assert.equal(r.done, false);
});

test("Trouver et recherche de la carte : noms contre catégories, accents, apostrophes, zone inconnue", () => {
  const cat = (q, z) => PO.findNearest(MOI, q, z).categorie; assert.equal(cat("élémentaire de feu"), "recherche par nom"); assert.equal(cat("Fleur de feu"), "recherche par nom"); assert.equal(cat("armure en mailles"), cat("armurier"));
  for (const q of ["feu de camp", "un feu", "le feu le plus proche", "feu"]) assert.equal(cat(q), cat("cuisiner"), q);
  assert.match(PO.findNearest(MOI, "aubergiste", "Zone Inventée").note, /« Zone Inventée » inconnue/); assert.equal(PO.findNearest(MOI, "aubergiste", "Durotar").note, undefined);
  const n = (q) => PO.mapSearch(q, MOI).results.map((x) => x.name); assert.ok(n("Écarlate").length > 5); assert.deepEqual(n("Écarlate"), n("ecarlate")); assert.deepEqual(n("l’ombre"), n("l'ombre"));
  const o = dbs().G.prepare(`SELECT name FROM npc WHERE name LIKE '%’%' AND data LIKE '%"spawns":{"%' LIMIT 1`).get().name; assert.ok(n(o.replace(/’/g, "'")).includes(o), o);
});

test("bouton « Cibler » : de retour après /bt stop", () => {
  const t = fs.readFileSync(new URL("./addon-collecte.test.mjs", import.meta.url), "utf8"), a = new AddonUI(); a.run(/const CLIENT = `([\s\S]*?)`;/.exec(t)[1] + '\nBigiToolsDB = {} NOMS = {} local c0 = CreateFrame CreateFrame = function(k, n, ...) local o = c0(k, n, ...) if n then NOMS[n] = o end o.vis = true o.Show = function(s) s.vis = true end o.Hide = function(s) s.vis = false end return o end');
  a.run(lua("Guide"), "Guide.lua"); const vu = () => a.run("return NOMS.BigiToolsMarkButton.vis");
  a.run('BigiToolsTarget.Set("Thrall")'); assert.equal(vu(), true); a.run('SlashCmdList.BIGITOOLSGO("va 1411 52.0 43.0 0 o Lieu")'); assert.equal(vu(), false);
  a.run('SlashCmdList.BIGITOOLSGO("stop") BigiToolsTarget.Set("Thrall")'); assert.equal(vu(), true);
});

test("versions d'essai : beta3 après beta2, version finale après beta ; « 2.0 » et « 2.0.0 » sont la même", () => {
  const v = (a, b) => A.sameVersion({ tocVersion: a }, { display: b, name: "", versions: [] });
  assert.equal(v("1.0-beta2", "1.0-beta3"), false); assert.equal(v("1.0-beta2", "1.0"), false); assert.equal(v("1.0-beta2", "1.0-beta2"), true); assert.equal(v("1.0", "1.0-beta3"), true); assert.equal(v("1.0-rc1", "1.0-beta9"), true); assert.equal(v("2.0", "Addon 2.0.0"), true); assert.equal(v("1.9", "1.10"), false);
});
