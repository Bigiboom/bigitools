// Base du joueur illisible : mise de côté, jamais supprimée, puis refaite.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, cleanup } from "./env.mjs";

const { PLAYER_DB } = await import("../src/paths.js");
const { openPlayerDB } = await import("../src/db.js");
after(cleanup);
test("base du joueur abîmée : gardée sous un autre nom, une nouvelle s'ouvre", () => {
  assert.ok(path.resolve(PLAYER_DB).startsWith(path.resolve(TMP)), "jamais la vraie base");
  const junk = Buffer.alloc(8192, 7);
  for (const s of ["-wal", "-shm"]) fs.rmSync(PLAYER_DB + s, { force: true });
  fs.writeFileSync(PLAYER_DB, junk);
  const db = openPlayerDB();
  assert.equal(db.prepare("SELECT COUNT(*) n FROM character").get().n, 0);
  db.close();
  const aside = fs.readdirSync(path.dirname(PLAYER_DB)).filter((f) => f.includes(".abimee-"));
  assert.equal(aside.length, 1);
  assert.ok(fs.readFileSync(path.join(path.dirname(PLAYER_DB), aside[0])).equals(junk), "contenu intact");
});
