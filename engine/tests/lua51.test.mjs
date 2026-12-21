// Le vrai code de l'addon sous Lua 5.1, la version du jeu (fengari, qui fait tourner les autres tests, est un Lua 5.3), avec les vrais
// fichiers de cartes BigiTools_Nav_* : mêmes chemins que l'app, flèche complète sans erreur, mémoire et temps sous des plafonds.
// Sauté sans Lua 5.1 (pip install --target engine/tests/lua51/pylua lupa) ou sans cartes installées dans le jeu.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadChars, cleanup } from "./env.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ADDON = path.resolve(HERE, "..", "..", "addon", "BigiTools");
const { WOW_DIR } = await import("../src/paths.js");
const NAVS = path.join(WOW_DIR || "", "Interface", "AddOns");
const ok = fs.existsSync(path.join(HERE, "lua51", "pylua", "lupa")) && fs.existsSync(path.join(NAVS, "BigiTools_Nav_EK", "Meta.lua"));
await loadChars();
after(cleanup);

test("addon sous Lua 5.1 avec les vraies cartes : chemins, flèche complète, mémoire", { skip: !ok && "Lua 5.1 (lupa) ou cartes du jeu absents" }, async () => {
  const r = spawnSync("python", [path.join(HERE, "lua51", "banc.py"), ADDON, NAVS], { encoding: "utf8", timeout: 600000, maxBuffer: 1 << 24 });
  assert.equal(r.status, 0, r.stderr);
  const o = JSON.parse(r.stdout.trim().split("\n").pop());
  const P = await import("../src/pathing.js");
  const app = (c, a, b) => P.groundDists(c, P.worldToBlock(...a), [P.worldToBlock(...b)], { horde: true })[0].yards;
  assert.ok(Math.abs(o.court - 1564) < 3, `court ${o.court}`);
  assert.ok(Math.abs(o.far0 - app(0, [1719, -818], [2300, -5300])) < 60, `longue distance ${o.far0}`);
  assert.ok(Math.abs(o.far1 - app(1, [339, -4706], [-2350, -1900])) < 60, `longue distance Kalimdor ${o.far1}`);
  assert.ok(o.long > 4000, `long par la flèche ${o.long}`);
  assert.equal(o.secours, "reseau", "recherche courte impossible : réseau des points de passage");
  assert.match(o.fleche_court, /calculé en jeu/); assert.match(o.fleche_long, /calculé en jeu/);
  assert.ok(o.carte_traits > 3, "tracé sur la grande carte (OpenMap)");
  assert.match(o.chasse, /Zone de chasse/);
  assert.equal(o.erreur, null, `erreur en jeu : ${o.erreur}`);
  assert.equal(o.vitesse, 14);
  // plafonds : mémoire gardée et temps de calcul (Lua 5.1 natif, proche du jeu)
  assert.ok(o.court_mo < 50, `mémoire après un trajet court : ${o.court_mo.toFixed(0)} Mo`);
  assert.ok(o.long_mo < 90, `mémoire après un trajet long : ${o.long_mo.toFixed(0)} Mo`);
  assert.ok(o.court_s < 3 && o.long_s < 8, `temps : ${o.court_s.toFixed(1)} s / ${o.long_s.toFixed(1)} s`);
});
