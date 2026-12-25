// Téléchargement des données du jeu : une erreur passagère est réessayée, une adresse absente ne l'est pas.
import test from "node:test";
import assert from "node:assert/strict";
import { recupere } from "../src/gamedata.js";
const rep = (status, corps = "ID,Nom") => ({ ok: status === 200, status, arrayBuffer: async () => new TextEncoder().encode(corps).buffer });
const suite = (...l) => { const f = async () => { f.n++; const x = l.shift(); if (x instanceof Error) throw x; return rep(x); }; f.n = 0; return f; };
const pauses = [0, 0, 0];
test("503 puis coupure puis réussite", async () => { const va = suite(503, new Error("coupure"), 200); assert.equal((await recupere("x", { pauses, va })).toString(), "ID,Nom"); assert.equal(va.n, 3); });
test("404 : un seul essai", async () => { const va = suite(404, 200); await assert.rejects(recupere("x", { pauses, va }), /404 x/); assert.equal(va.n, 1); });
test("panne durable : quatre essais puis l'erreur", async () => { const va = suite(503, 503, 503, 503, 200); await assert.rejects(recupere("x", { pauses, va }), /503 x/); assert.equal(va.n, 4); });
