// Cartes de grottes sans réseau : dossier de données vide, à soi.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DATA_DIR = process.env.BIGITOOLS_DATA = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-grottes-"));
process.on("exit", () => fs.rmSync(DATA_DIR, { recursive: true, force: true }));
const { caves, caveImage } = await import("../src/caves.js");

test("Grotte : le réseau coupé n'enregistre pas une image trouée", async () => {
  const id = caves().find((c) => !c.mini).id, dir = path.join(DATA_DIR, "caves"), vrai = globalThis.fetch;
  let n = 0;
  globalThis.fetch = async () => { n++; throw new TypeError("fetch failed"); };
  try {
    await assert.rejects(() => caveImage(id));
    assert.deepEqual(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".png")) : [], []);
    const avant = n;
    await assert.rejects(() => caveImage(id));
    assert.ok(n > avant, "redemandée");
  } finally { globalThis.fetch = vrai; }
});
