// Relief : disque plein pendant les niveaux réduits, puis relance ; fichier d'état abîmé. Tuiles et images inventées.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

test("disque plein : le relief prêt reste, le manque est refait à la relance", async () => {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-relief-")), T = path.join(D, "terrain"), vraie = fs.writeFileSync, dit = console.error;
  const img = { isEmpty: () => false, getSize: () => ({ width: 512, height: 512 }), toBitmap: () => Buffer.alloc(512 * 512 * 4), resize() { return this; }, toJPEG: () => Buffer.from("jpg") };
  const n = (L) => { try { return fs.readdirSync(path.join(T, "0", String(L))).length; } catch { return 0; } };
  let refuse = () => false; globalThis.fetch = () => new Promise(() => {}); console.error = () => {};
  fs.writeFileSync = (f, ...a) => { if (refuse(String(f))) throw Object.assign(new Error("ENOSPC"), { code: "ENOSPC" }); return vraie(f, ...a); };
  const lance = async (k, fini) => { const m = await import(`../terrain.mjs?${k}`); m.init({ nativeImage: { createFromPath: () => img, createFromBitmap: () => img }, dataDir: D }); m.start(); for (let i = 0; i < 300 && !fini(m.status()); i++) await new Promise((r) => setTimeout(r, 100)); return m.status(); };
  try {
    fs.mkdirSync(path.join(T, "0", "0"), { recursive: true });
    for (let x = 20; x < 28; x++) for (let y = 20; y < 28; y++) vraie(path.join(T, "0", "0", `${x}_${y}.jpg`), "jpg");
    vraie(path.join(T, "state.json"), ""); // vidé par une coupure
    refuse = (f) => /[\\/]0[\\/][2-9][\\/]/.test(f);
    assert.equal((await lance("plein", (e) => e.plein)).plein, true); assert.deepEqual([n(0), n(1), n(2)], [64, 16, 0]);
    refuse = () => false; await lance("libre", () => n(6)); assert.deepEqual([n(0), n(1), n(2), n(3), n(6)], [64, 16, 4, 4, 1]);
    // tuile arrivée juste avant une coupure : ses niveaux réduits sont plus vieux qu'elle
    const vieux = path.join(T, "0", "1", "10_10.jpg"), t = new Date(Date.now() + 60000), avant = fs.statSync(vieux).mtimeMs; fs.utimesSync(path.join(T, "0", "0", "20_20.jpg"), t, t);
    await lance("coupure", () => fs.statSync(vieux).mtimeMs > avant); assert.ok(fs.statSync(vieux).mtimeMs > avant);
  } finally { fs.writeFileSync = vraie; console.error = dit; }
  setTimeout(() => { try { fs.rmSync(D, { recursive: true, force: true }); } catch { /* encore tenu */ } process.exit(); }, 50);
});
