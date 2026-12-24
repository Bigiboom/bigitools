// Guides embarqués dans BigiUI : le moteur se tire de Steps.lua sans rien qui dépende de BigiTools, et la flèche d'ici s'efface.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ici = path.dirname(fileURLToPath(import.meta.url));
test("moteur des guides : tiré de Steps.lua, licences jointes", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "guides-"));
  try {
    execFileSync(process.execPath, ["--no-warnings", path.join(ici, "../tools/guides-addon.mjs"), "--annexes", d]);
    const m = fs.readFileSync(path.join(d, "Moteur.lua"), "utf8");
    assert.match(m, /BIGILUA_Guides\.moteur = S/);
    assert.doesNotMatch(m.replace(/--.*$/gm, ""), /BigiTools(DB|Key|Plans|Steps|Nav)/);
    for (const f of ["LICENCE-RestedXP.txt", "LICENCE-Polestar.txt", "NOTICES-Polestar.txt"]) assert.ok(fs.statSync(path.join(d, f)).size > 1000, f);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
test("flèche : elle s'efface devant un guide de BigiUI", () => {
  const a = fs.readFileSync(path.join(ici, "../../addon/BigiTools/Arrow.lua"), "utf8");
  assert.match(a, /BigiUI\.GuideActif\(\) then state, r = nil, nil end/);
});
