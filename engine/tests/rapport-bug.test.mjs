// « Signaler un bug » : contexte joint sans donnée perso, et relais (relais\worker.js) avec un faux GitHub.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadChars, cleanup, TMP } from "./env.mjs";

await loadChars();
const LO = await import("../src/liveoverlay.js");
const SL = await import("../src/sessionlog.js");
const { bugContext, bigiuiErreurs } = await import("../src/bugcontext.js");
const W = await import("../../relais/worker.js");
after(cleanup);
const KEY = "Testeur-Alpha";

test("Contexte : quêtes en cours, étapes affichées et actions du perso, sans nom ni royaume", () => {
  SL.logShown({ key: KEY, d: { guideId: "ps-50-60-mount-hyjal", step: 51, lines: [{ text: "Rendre la quête" }] }, pos: { cont: 1, bx: 40.2476, by: 28.9 }, mapID: 1454 });
  SL.logShown({ key: "Autre-Perso", d: { guideId: "guide-autre", step: 3, lines: [{ text: "x" }] } });
  LO.liveOverlay({ key: KEY, level: 57, classFile: "MAGE", quests: [{ id: 99901, done: false, obj: [[2, 8]] }], turned: [99902] });
  const c = bugContext({ key: KEY }), t = JSON.stringify(c);
  assert.ok(c.quests.some((q) => q.includes("99901") && q.includes("2/8")), t);
  assert.ok(c.events.some((e) => e.includes("ps-50-60-mount-hyjal étape 51 : Rendre la quête [carte 1454, position 40.25 / 28.90")), t);
  assert.ok(c.events.some((e) => e.includes("rendue : quête 99902")), t);
  assert.ok(!t.includes("guide-autre") && !t.includes(KEY) && !t.includes("Alpha"), t);
});

test("Contexte : sans perso, vide et sans erreur", () => assert.deepEqual(bugContext({}), { quests: [], events: [] }));

test("Contexte : erreurs de BigiUI de la session la plus récente, jamais les messages privés", () => {
  const w = fs.mkdtempSync(path.join(TMP, "jeu-")), f = (c) => path.join(w, "WTF/Account", c, "SavedVariables/BIGILUA.lua");
  assert.equal(bigiuiErreurs(w), null);
  for (const [c, v] of [["A", "0.9.0"], ["B", "1.0.0"]]) { fs.mkdirSync(path.dirname(f(c)), { recursive: true });
    fs.writeFileSync(f(c), `BIGILUA_DB = {\r\n["messages"] = {\r\n"12:00:00 ERREUR secret de Kiara",\r\n},\r\n["journal"] = {\r\n"16:07:34 version : ${v}, client 1.60.1",\r\n"16:07:35 suivi : prêt",\r\n"16:09:00 ERREUR carte : Interface/AddOns/BIGILUA/Carte.lua:12: attempt to index \\"x\\" (nil)\\nsuite",\r\n},\r\n}\r\n`); }
  fs.utimesSync(f("A"), 1, 1);
  const r = bigiuiErreurs(w);
  assert.equal(r.version, "1.0.0"); assert.deepEqual(r.erreurs, ['16:09:00 ERREUR carte : Interface/AddOns/BIGILUA/Carte.lua:12: attempt to index "x" (nil) suite']);
  assert.ok(!JSON.stringify(r).includes("Kiara"));
});

const ID = "0b0e7a52-6a0c-4c3e-9a51-1c2d3e4f5a6b";
const oui = { limit: async () => ({ success: true }) }, non = { limit: async () => ({ success: false }) };
async function relais(corps, { env = {}, issues = [], method = "POST", ghStatus = 201 } = {}) {
  const appels = [], vrai = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => { appels.push({ u, method: o.method, body: o.body && JSON.parse(o.body), auth: o.headers.authorization });
    return new Response(JSON.stringify(o.method === "GET" ? issues : { number: 7 }), { status: o.method === "GET" ? 200 : ghStatus }); };
  try {
    const res = await W.default.fetch(new Request("https://x/rapport", { method, body: method === "POST" ? (typeof corps === "string" ? corps : JSON.stringify(corps)) : undefined }), { PAR_JOUEUR: oui, TOTAL: oui, GITHUB_TOKEN: "cle\n", ...env });
    return { status: res.status, texte: await res.text(), appels };
  } finally { globalThis.fetch = vrai; }
}

test("Relais : rapport simple -> une issue, mentions neutralisées, clé jamais renvoyée", async () => {
  const r = await relais({ id: ID, title: "[Bug] test", body: "coucou @quelquun" });
  assert.equal(r.status, 201); assert.equal(r.appels.length, 1);
  assert.equal(r.appels[0].auth, "Bearer cle");
  assert.ok(!r.appels[0].body.body.includes("@quelquun")); assert.ok(!r.texte.includes("cle"));
});
test("Relais : capture rangée avant l'issue", async () => {
  const r = await relais({ id: ID, title: "t", body: "b", shot: "/9j/AAAA" });
  assert.ok(r.appels[0].u.endsWith(`contents/captures/${ID}.jpg`)); assert.ok(r.appels[1].body.body.includes("![capture]"));
});
test("Relais : renvoi d'un rapport déjà reçu -> pas de doublon", async () => {
  const r = await relais({ id: ID, title: "t", body: "b", retry: true }, { issues: [{ body: `… rapport ${ID}` }] });
  assert.equal(r.status, 200); assert.ok(r.appels.every((a) => a.method === "GET"));
});
test("Relais : refus sans jamais appeler GitHub (illisible, invalide, trop gros, trop fréquent, GET)", async () => {
  for (const [corps, opt, code] of [["{", {}, 400], [{ id: "../x", title: "t", body: "b" }, {}, 400], [{ id: ID, title: "t", body: "b", shot: "<svg>" }, {}, 400],
    ["x".repeat(2_000_001), {}, 413], [{ id: ID, title: "t", body: "b" }, { env: { PAR_JOUEUR: non } }, 429], [{ id: ID, title: "t", body: "b" }, { env: { TOTAL: non } }, 429], [null, { method: "GET" }, 405]]) {
    const r = await relais(corps, opt); assert.equal(r.status, code); assert.equal(r.appels.length, 0);
  }
});
test("Relais : GitHub en panne -> erreur 502, l'app garde le rapport", async () => assert.equal((await relais({ id: ID, title: "t", body: "b" }, { ghStatus: 401 })).status, 502));

test("Masque des pseudos : mots entiers seulement, noms courts seulement seuls, noms composés d'abord", async () => {
  const { nameMask } = await import("../../app/renderer/masque.js");
  const m = nameMask(["Testeur-Gam", "Testeur", "Gam", "Ka", "Éloïse", "a.b+c", "", null]);
  assert.equal(m("MP de Testeur-Gam", "X"), "MP de X");
  assert.equal(m("TesteurPro, Testeur et Gamme", "X"), "TesteurPro, X et Gamme");
  assert.equal(m(" Ka ", "X"), " X "); assert.equal(m("Ka brisés", "X"), "Ka brisés");
  assert.equal(m("Toi → Éloïse : salut", "X"), "Toi → X : salut"); assert.equal(m("a.b+c aXb+c", "X"), "X aXb+c");
  assert.equal(nameMask([])("rien à cacher"), "rien à cacher");
});

test("Chemins : dossier du compte (espaces compris) et compte WoW masqués, en clair comme en JSON", async () => {
  const { pathMask } = await import("../../app/renderer/masque.js");
  for (const t of ["C:\\Users\\Jean Test\\AppData\\x.log", "\"C:\\\\Users\\\\Jean Test\\\\AppData\"", "C:/Users/Jean Test/AppData/x", "/Users/jean test/Library/x", "/home/jean/x"])
    assert.ok(!/jean/i.test(pathMask(t)) && !/test/i.test(pathMask(t).replace(/^"|"$/g, "")), pathMask(t));
  assert.equal(pathMask("C:\\Jeu\\WTF\\Account\\1234567#1\\SavedVariables\\BigiTools.lua"), "C:\\Jeu\\WTF\\Account\\<compte>\\SavedVariables\\BigiTools.lua");
});
